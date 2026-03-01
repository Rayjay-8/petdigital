# 🐾 PetOS — Seu Pet Digital no Linux

Um pet digital que vive como janela flutuante no seu desktop, sempre visível, com botões reais de fechar/minimizar/maximizar.

## ✨ Funcionalidades

- Janela **frameless** com botões customizados (macOS style)
- **Always on top** — fica na frente de todas as janelas
- **Arrastável** pela titlebar
- Pet pixel art animado 24×24 com múltiplas expressões
- 4 stats: Vida, Fome, Humor, Energia — decaem com o tempo
- Ações: Comer, Brincar, Dormir, Remédio
- Log de terminal com histórico
- Mensagens aleatórias do pet

## 🚀 Instalação

### Pré-requisitos
- Node.js 18+ → https://nodejs.org

### Passos

```bash
# Entre na pasta
cd petos

# Instale as dependências
npm install

# Rode o pet!
npm start
```

## 🖥️ Iniciar automaticamente com o Linux

### Opção 1 — Autostart (GNOME/KDE/XFCE)
```bash
mkdir -p ~/.config/autostart
cat > ~/.config/autostart/petos.desktop << EOF
[Desktop Entry]
Type=Application
Name=PetOS
Exec=/usr/bin/node /caminho/para/petos/node_modules/.bin/electron /caminho/para/petos
Hidden=false
X-GNOME-Autostart-enabled=true
EOF
```

### Opção 2 — Criar atalho no desktop
```bash
cat > ~/Desktop/PetOS.desktop << EOF
[Desktop Entry]
Type=Application
Name=PetOS
Comment=Seu pet digital
Exec=npm start
Path=/caminho/para/petos
Terminal=false
Icon=/caminho/para/petos/icon.png
EOF
chmod +x ~/Desktop/PetOS.desktop
```

## 📦 Gerar executável (.AppImage ou .deb)

```bash
npm run build
# Arquivo gerado em: dist/
```

## 🎮 Controles

| Ação      | Efeito                           |
|-----------|----------------------------------|
| 🍖 Comer  | +Fome, +Vida                     |
| 🎮 Brincar| +Humor, -Energia, -Fome          |
| 💤 Dormir | Recupera Energia e Vida (toggle) |
| 💊 Remédio| +Vida                            |

> Cuide bem do BITSY! Se os stats zerarão ele vai ficar bem triste 😢
