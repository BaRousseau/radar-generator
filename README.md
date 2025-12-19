# Radar Generator

Un générateur de graphiques radar (toile d'araignée) en SVG.

## Description

Ce projet génère des graphiques radar SVG pour visualiser les compétences de personnes. Chaque personne obtient son propre fichier SVG stylisé. Le projet utilise D3.js, la bibliothèque de visualisation de données JavaScript la plus puissante et flexible, avec JSDOM pour le rendu côté serveur.

## Installation

```bash
# Cloner le dépôt
git clone <repository-url>
cd radar-generator

# Installer Deno (si ce n'est pas déjà fait)
# Windows (PowerShell):
irm https://deno.land/install.ps1 | iex

# macOS/Linux:
curl -fsSL https://deno.land/install.sh | sh
```

## Example

```bash
deno task start examples/team.json
```

## Utilisation

```bash
deno task start <input_json_file> [output_directory]
```

## Licence

MIT
