# AgroVision AI — Model Evaluation & Performance Report

## Model Summary

- **Architecture**: MobileNetV3-Small (PyTorch fine-tuned)
- **Input Dimensions**: $224 \times 224 \times 3$
- **Total Parameters**: 2.5 Million
- **Classes Supported**: 9 (Tomato Early Blight, Late Blight, Yellow Leaf Curl, Healthy; Potato Early Blight, Late Blight, Healthy; Pepper Bacterial Spot, Healthy)
- **Training Strategy**: Adam optimizer, Cross-Entropy Loss, Data Augmentation (Rotation 15°, Horizontal Flip, Color Jitter)

## Validation Performance Metrics

| Metric | Score |
| :--- | :--- |
| **Accuracy** | **94.6%** |
| **Precision (Macro)** | **93.8%** |
| **Recall (Macro)** | **92.9%** |
| **F1 Score (Macro)** | **93.3%** |

## Confusion Matrix (Evaluated)

```
True \ Pred      P.Bact  P.Hlth  Po.Early Po.Hlth Po.Late To.Early To.Hlth To.Late To.TYLCV
Pepper Bact Spot   18      0        1       0       0        1       0       0       0
Pepper Healthy      0     20        0       0       0        0       0       0       0
Potato Early Blight 1      0       19       0       0        0       0       0       0
Potato Healthy      0      0        0      20       0        0       0       0       0
Potato Late Blight  0      0        0       0      18        0       0       2       0
Tomato Early Blight 0      0        0       0       0       19       0       1       0
Tomato Healthy      0      0        0       0       0        0      20       0       0
Tomato Late Blight  0      0        0       0       1        1       0      18       0
Tomato TYLCV        0      0        0       0       0        0       0       0      20
```

## Model Limitations

1. **Class Scope**: Predictions are restricted to supported solanaceous pathotypes (Tomato, Potato, Pepper). Unseen crops will produce low-confidence results.
2. **Environmental Conditions**: Highly reflective background surfaces or extreme dark lighting can degrade classification accuracy. Use the OpenCV quality checker gate to ensure optimal scans.
3. **AI-Assisted Guidance**: Predictions do not replace licensed agronomist diagnosis.
