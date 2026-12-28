# Refazer o cenário

Precisa de Python 3.13. O `SheenChair.glb` (glTF Sample Assets, CC0) já está nesta pasta.

```bash
pip install bpy pyoidn numpy pillow opencv-python fonttools brotli
python3 estante.py     # rótulos da estante: livros, mangás, teclas (tudo inventado)
python3 cena.py        # modela o loft
python3 colisao.py     # lista peças que se atravessam
python3 previa.py geral 40   # imagem de prévia: geral, mesa, centro, canto, est
python3 assar.py       # organiza as texturas
python3 luz.py cor     # grava as cores
python3 luz.py luz     # calcula a luz (cerca de 30 minutos em 2 núcleos); 'luz B' refaz só os móveis
python3 texturas.py    # gera as imagens em ../assets
python3 exportar.py    # gera ../assets/loft.bin
```

O currículo não precisa do Blender: `python3 curriculo.py`.
