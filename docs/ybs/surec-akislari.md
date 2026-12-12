# AUTODEFENSE Senaryo 3 — Süreç Akışları ve Ortak Karar Protokolü

## 1. Mevcut Durum (As-Is) — Manuel Akış

```mermaid
flowchart LR
    A["Arka Hat: Gecikme Bildirimi"] --> B["Lojistik: Manuel Teyit (Darboğaz 1)"]
    B --> C["Saha Planlama: Excel Analizi (Darboğaz 2)"]
    C --> D["Birimler: Kaynak Pazarlığı (Darboğaz 3)"]
    D --> E["Üst Komuta: Manuel İmza (Darboğaz 4)"]
    E --> F["Ön Hat: Güncel Görev Planı"]
