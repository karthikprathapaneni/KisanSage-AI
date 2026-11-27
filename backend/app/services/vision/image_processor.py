import io
from pathlib import Path
from typing import Tuple, Dict, Any, List
from PIL import Image, ImageOps, ImageFilter
import numpy as np

class ImageProcessor:
    @staticmethod
    def inspect_and_preprocess(
        file_bytes: bytes,
        save_path: Path,
        thumbnail_path: Path = None,
        max_size: Tuple[int, int] = (1024, 1024)
    ) -> Tuple[bool, Dict[str, Any]]:
        """
        Validates image quality:
        - Checks dimensions & resolution
        - Computes Laplacian/gradient variance for blur
        - Computes mean brightness & contrast
        - Automatically fixes EXIF rotation
        - Resizes and compresses safely
        - Generates thumbnail if requested
        """
        try:
            img = Image.open(io.BytesIO(file_bytes))
        except Exception as e:
            return False, {
                "is_usable": False,
                "blur_score": 0.0,
                "brightness_score": 0.0,
                "resolution": "0x0",
                "message": f"Invalid image file format or corrupted payload: {str(e)}",
                "suggestions": ["Please upload a standard JPEG, PNG, or WEBP photograph of the crop."]
            }
            
        # Respect EXIF Orientation
        try:
            img = ImageOps.exif_transpose(img)
        except Exception:
            pass
            
        # Convert to RGB if palette/RGBA
        if img.mode != "RGB":
            img = img.convert("RGB")
            
        width, height = img.size
        resolution_str = f"{width}x{height}"
        suggestions = []
        is_usable = True
        
        # 1. Resolution Check
        if width < 200 or height < 200:
            is_usable = False
            suggestions.append(f"Image resolution ({resolution_str}) is too small. Please provide an image with at least 500x500 pixels for accurate symptom detection.")

        # 2. Brightness & Contrast Assessment
        grayscale = img.convert("L")
        np_gray = np.array(grayscale, dtype=np.float32)
        mean_brightness = float(np.mean(np_gray))
        std_contrast = float(np.std(np_gray))
        
        if mean_brightness < 35.0:
            is_usable = False
            suggestions.append(f"Image is underexposed/too dark (brightness: {round(mean_brightness, 1)}/255). Please retake the photo in daylight or with adequate flash/illumination.")
        elif mean_brightness > 235.0:
            is_usable = False
            suggestions.append(f"Image is overexposed/glared (brightness: {round(mean_brightness, 1)}/255). Please avoid direct glare or flash reflections on the leaf surface.")

        if std_contrast < 15.0:
            suggestions.append("Low contrast detected. Please ensure clear separation between the leaf and background.")

        # 3. Blur Detection (Laplacian gradient variance)
        # Apply a Laplacian convolution kernel
        laplacian_kernel = np.array([[0, 1, 0], [1, -4, 1], [0, 1, 0]], dtype=np.float32)
        # Pad grayscale array
        padded = np.pad(np_gray, pad_width=1, mode='edge')
        # Fast 2D convolution for variance of Laplacian
        convolved = (
            padded[0:-2, 1:-1] +
            padded[2:, 1:-1] +
            padded[1:-1, 0:-2] +
            padded[1:-1, 2:] -
            4 * padded[1:-1, 1:-1]
        )
        blur_score = float(np.var(convolved))
        
        # Blur threshold: < 80 typically indicates noticeable optical or motion blur
        if blur_score < 75.0:
            if blur_score < 35.0:
                is_usable = False
                suggestions.append(f"Severe motion or optical blur detected (sharpness: {round(blur_score, 1)}). Please hold your camera steady and refocus on the affected lesions.")
            else:
                suggestions.append(f"Mild blur detected (sharpness: {round(blur_score, 1)}). For highest diagnostic accuracy, take a sharper close-up shot.")

        # 4. Resize and Save Optimized Copy
        save_path.parent.mkdir(parents=True, exist_ok=True)
        img_resized = img.copy()
        img_resized.thumbnail(max_size, Image.Resampling.LANCZOS)
        img_resized.save(save_path, "JPEG", quality=85, optimize=True)
        
        # 5. Thumbnail
        if thumbnail_path:
            thumbnail_path.parent.mkdir(parents=True, exist_ok=True)
            thumb = img.copy()
            thumb.thumbnail((250, 250), Image.Resampling.LANCZOS)
            thumb.save(thumbnail_path, "JPEG", quality=80)
            
        message = "Image quality is suitable for diagnostic analysis." if is_usable else "Image quality is suboptimal for reliable AI diagnosis."
        if not suggestions:
            suggestions.append("Photo quality, lighting, and focus are optimal for disease detection.")

        return is_usable, {
            "is_usable": is_usable,
            "blur_score": round(blur_score, 1),
            "brightness_score": round(mean_brightness, 1),
            "resolution": resolution_str,
            "message": message,
            "suggestions": suggestions
        }
