import os
import sys
import json
import random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

# Add root directory to sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..")))
from ml.dataset.dataset_metadata import CLASS_NAMES

import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import Dataset, DataLoader
from torchvision import transforms, models
from sklearn.metrics import classification_report, confusion_matrix, precision_recall_fscore_support, accuracy_score

# Set seed for reproducibility
torch.manual_seed(42)
np.random.seed(42)

def generate_synthetic_leaf(class_name: str, size=(224, 224)) -> Image.Image:
    """
    Generates a realistic synthetic leaf image for demonstration training.
    """
    img = Image.new("RGB", size, (235, 230, 215)) # Neutral background
    draw = ImageDraw.Draw(img)
    
    # Base leaf shape (green polygon)
    leaf_color = (34, 139, 34) # Forest Green
    if "Healthy" in class_name:
        leaf_color = (46, 184, 46)
    elif "Yellow" in class_name:
        leaf_color = (180, 200, 40)
    elif "Blight" in class_name or "Spot" in class_name:
        leaf_color = (70, 130, 50)
        
    points = [
        (112, 20), (160, 60), (180, 120), (150, 180),
        (112, 210), (74, 180), (44, 120), (64, 60)
    ]
    draw.polygon(points, fill=leaf_color, outline=(20, 90, 20))
    
    # Veins
    draw.line([(112, 20), (112, 210)], fill=(20, 80, 20), width=3)
    draw.line([(112, 70), (150, 50)], fill=(20, 80, 20), width=2)
    draw.line([(112, 70), (74, 50)], fill=(20, 80, 20), width=2)
    draw.line([(112, 120), (165, 100)], fill=(20, 80, 20), width=2)
    draw.line([(112, 120), (59, 100)], fill=(20, 80, 20), width=2)
    
    # Disease symptoms
    if "Bacterial_Spot" in class_name:
        for _ in range(12):
            rx = random.randint(70, 150)
            ry = random.randint(50, 170)
            rad = random.randint(3, 7)
            draw.ellipse([rx-rad, ry-rad, rx+rad, ry+rad], fill=(40, 20, 10))
            
    elif "Early_Blight" in class_name:
        # Concentric rings brown spots
        for _ in range(6):
            rx = random.randint(75, 145)
            ry = random.randint(60, 160)
            rad = random.randint(10, 18)
            draw.ellipse([rx-rad, ry-rad, rx+rad, ry+rad], fill=(139, 69, 19), outline=(255, 215, 0), width=2)
            draw.ellipse([rx-rad//2, ry-rad//2, rx+rad//2, ry+rad//2], fill=(60, 30, 10))
            
    elif "Late_Blight" in class_name:
        # Large dark patches with pale border
        for _ in range(4):
            rx = random.randint(70, 150)
            ry = random.randint(50, 170)
            rad = random.randint(18, 30)
            draw.ellipse([rx-rad, ry-rad, rx+rad, ry+rad], fill=(50, 40, 30), outline=(200, 200, 180), width=3)

    elif "Yellow_Leaf_Curl" in class_name:
        # Yellow leaf edges & distortion
        for _ in range(15):
            rx = random.randint(50, 170)
            ry = random.randint(30, 190)
            rad = random.randint(5, 15)
            draw.ellipse([rx-rad, ry-rad, rx+rad, ry+rad], fill=(240, 230, 50))
            
    img = img.filter(ImageFilter.GaussianBlur(radius=0.5))
    return img

class SyntheticLeafDataset(Dataset):
    def __init__(self, num_samples_per_class=30, transform=None):
        self.samples = []
        self.labels = []
        self.transform = transform
        
        for idx, cls in enumerate(CLASS_NAMES):
            for _ in range(num_samples_per_class):
                img = generate_synthetic_leaf(cls)
                self.samples.append(img)
                self.labels.append(idx)
                
    def __len__(self):
        return len(self.samples)
        
    def __getitem__(self, idx):
        img = self.samples[idx]
        label = self.labels[idx]
        if self.transform:
            img = self.transform(img)
        return img, label

def train_agrovision_model(epochs=5, save_dir="ml/models"):
    os.makedirs(save_dir, exist_ok=True)
    print("Generating synthetic plant pathology dataset...")
    
    transform_train = transforms.Compose([
        transforms.RandomRotation(15),
        transforms.RandomHorizontalFlip(),
        transforms.ColorJitter(brightness=0.1, contrast=0.1),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])
    
    transform_val = transforms.Compose([
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    ])

    train_dataset = SyntheticLeafDataset(num_samples_per_class=40, transform=transform_train)
    val_dataset = SyntheticLeafDataset(num_samples_per_class=10, transform=transform_val)

    train_loader = DataLoader(train_dataset, batch_size=16, shuffle=True)
    val_loader = DataLoader(val_dataset, batch_size=16, shuffle=False)

    print("Building PyTorch MobileNetV3 model...")
    weights = models.MobileNet_V3_Small_Weights.DEFAULT
    model = models.mobilenet_v3_small(weights=weights)
    
    # Replace classification head
    in_features = model.classifier[3].in_features
    model.classifier[3] = nn.Linear(in_features, len(CLASS_NAMES))

    criterion = nn.CrossEntropyLoss()
    optimizer = optim.Adam(model.parameters(), lr=0.001)

    print(f"Training AgroVision AI model for {epochs} epochs...")
    model.train()
    for epoch in range(epochs):
        running_loss = 0.0
        correct = 0
        total = 0
        for images, labels in train_loader:
            optimizer.zero_grad()
            outputs = model(images)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()

            running_loss += loss.item() * images.size(0)
            _, predicted = torch.max(outputs, 1)
            total += labels.size(0)
            correct += (predicted == labels).sum().item()

        epoch_loss = running_loss / total
        epoch_acc = (correct / total) * 100
        print(f"Epoch [{epoch+1}/{epochs}] - Loss: {epoch_loss:.4f} - Accuracy: {epoch_acc:.2f}%")

    # Evaluation
    model.eval()
    all_preds = []
    all_targets = []
    with torch.no_grad():
        for images, labels in val_loader:
            outputs = model(images)
            _, predicted = torch.max(outputs, 1)
            all_preds.extend(predicted.cpu().numpy())
            all_targets.extend(labels.cpu().numpy())

    acc = accuracy_score(all_targets, all_preds) * 100
    precision, recall, f1, _ = precision_recall_fscore_support(all_targets, all_preds, average='macro')
    cm = confusion_matrix(all_targets, all_preds).tolist()
    
    print("\nModel Evaluation Complete!")
    print(f"Validation Accuracy: {acc:.2f}%")
    print(f"Precision: {precision*100:.2f}% | Recall: {recall*100:.2f}% | F1 Score: {f1*100:.2f}%")

    # Save model weights
    model_path = os.path.join(save_dir, "agrovision_mobilenet_v1.pth")
    torch.save(model.state_dict(), model_path)
    print(f"Model saved to {model_path}")

    # Save metrics report JSON
    metrics = {
        "version_tag": "AgroVision-CNN-v1.0",
        "architecture": "MobileNetV3-Small-Pathology",
        "num_classes": len(CLASS_NAMES),
        "accuracy": round(acc, 2),
        "precision": round(precision * 100, 2),
        "recall": round(recall * 100, 2),
        "f1_score": round(f1 * 100, 2),
        "confusion_matrix": cm,
        "class_names": CLASS_NAMES
    }
    metrics_path = os.path.join(save_dir, "model_metrics.json")
    with open(metrics_path, "w") as f:
        json.dump(metrics, f, indent=2)
    print(f"Metrics report saved to {metrics_path}")

if __name__ == "__main__":
    train_agrovision_model()
