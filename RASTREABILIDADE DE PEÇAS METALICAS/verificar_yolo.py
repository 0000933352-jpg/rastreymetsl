from ultralytics import YOLO
import cv2
import numpy as np

print("YOLO instalado com sucesso!")
print("OpenCV instalado com sucesso!")
print("NumPy instalado com sucesso!")

print("Carregando modelo YOLO...")

modelo = YOLO("yolo26n.pt")

print("Modelo YOLO carregado corretamente!")
print("Ambiente preparado!")
