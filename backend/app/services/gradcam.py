import os
import cv2
import torch
import torch.nn as nn
import numpy as np
from PIL import Image
from torchvision import transforms

class GradCAM:
    def __init__(self, model: nn.Module, target_layer: nn.Module):
        self.model = model
        self.target_layer = target_layer
        self.gradients = None
        self.activations = None
        
        # Register hooks
        target_layer.register_forward_hook(self._save_activation)
        target_layer.register_full_backward_hook(self._save_gradient)

    def _save_activation(self, module, input, output):
        self.activations = output.detach()

    def _save_gradient(self, module, grad_input, grad_output):
        self.gradients = grad_output[0].detach()

    def generate_heatmap(self, input_tensor: torch.Tensor, class_idx: int) -> np.ndarray:
        self.model.zero_grad()
        output = self.model(input_tensor)
        
        score = output[0, class_idx]
        score.backward()

        gradients = self.gradients[0].cpu().data.numpy() # (C, H, W)
        activations = self.activations[0].cpu().data.numpy() # (C, H, W)

        weights = np.mean(gradients, axis=(1, 2)) # Global average pooling of gradients
        cam = np.zeros(activations.shape[1:], dtype=np.float32)

        for i, w in enumerate(weights):
            cam += w * activations[i, :, :]

        cam = np.maximum(cam, 0) # ReLU
        if np.max(cam) > 0:
            cam = cam / np.max(cam) # Normalize 0 to 1

        cam = cv2.resize(cam, (224, 224))
        return cam

def generate_gradcam_overlay(model: nn.Module, pil_image: Image.Image, predicted_idx: int, save_path: str) -> str:
    """
    Computes Grad-CAM for the predicted class and saves an overlay image to disk.
    """
    try:
        model.eval()
        target_layer = model.features[-1]
        grad_cam = GradCAM(model, target_layer)

        # Preprocess image
        transform = transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
        ])

        input_tensor = transform(pil_image).unsqueeze(0)
        heatmap = grad_cam.generate_heatmap(input_tensor, predicted_idx)

        # Convert PIL image to BGR numpy array
        img_np = np.array(pil_image.resize((224, 224)))
        img_bgr = cv2.cvtColor(img_np, cv2.COLOR_RGB2BGR)

        # Create color heatmap
        heatmap_colored = cv2.applyColorMap(np.uint8(255 * heatmap), cv2.COLORMAP_JET)

        # Overlay heatmap on original image
        overlay = cv2.addWeighted(img_bgr, 0.6, heatmap_colored, 0.4, 0)

        os.makedirs(os.path.dirname(save_path), exist_ok=True)
        cv2.imwrite(save_path, overlay)
        return save_path
    except Exception as e:
        print(f"Error generating GradCAM heatmap: {e}")
        return ""
