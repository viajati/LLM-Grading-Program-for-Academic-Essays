# LLM Engineering Essay Grading Feedback System

*A High-Precision, Multi-Stage Platform for Customizable Academic Writing Evaluation*

A research prototype for academic writing assessment using Google Gemini, Python, FastAPI and React.

**Winner — 2025 NTHU Undergraduate Academic Poster Competition**

National Tsing Hua University · Interdisciplinary Program of EECS

## Overview

The system explores how large language models can assist with academic writing by applying writing guidelines, identifying grammar issues and presenting structured feedback for review. It combines experimental notebooks with a web application.

## Research findings

The original poster reports over 80% accuracy for grammar and style using section-aware feedback. Feedback follows a structured sequence: detected sentence, rule reference, explanation, and suggested correction. The poster does not specify the evaluation sample size or metric definition, so this result should be interpreted as a reported prototype finding.

Key innovations include context-aware rules, adaptive scoring, feedback management, reduced token usage, and file URI reuse.

## Architecture

```mermaid
flowchart LR
    A[Document ingestion and parsing] --> B[Grammar correction: Gemini 2.5 Flash]
    B --> C[Paper structure analysis]
    C --> D[Stylistic verification: IEEE and custom rules]
    D --> E[Feedback and scoring]
```

## Features

- Essay upload and document registration
- Grammar analysis using Gemini
- Writing guidelines based on IEEE, Strunk and White, and Whitesides
- Feedback scoring, review and history management
- React and TypeScript interface with Firebase integration

## Repository structure

| Path | Purpose |
| --- | --- |
| `backend/` | FastAPI application and Python analysis modules |
| `essay-feedback-platform/` | React and TypeScript frontend |
| `rules/` | Academic writing guidelines |
| `*.ipynb` | Research experiments and notebook versions |
| `src/`, `public/` | Earlier frontend implementation retained for reference |
| `docs/` | Research presentation materials |

## Local development

Python 3.10 and Node.js are recommended starting points.

```bash
git clone https://github.com/viajati/LLM-Grading-Program-for-Academic-Essays.git
cd LLM-Grading-Program-for-Academic-Essays
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
export GEMINI_API_KEY="your-key"
mkdir -p backend/essay backend/manifest backend/output backend/summary essay manifest output pdf summary
cd backend
uvicorn app:app --reload
```

In a separate terminal, from the repository root:

```bash
cd essay-feedback-platform
npm ci
npm start
```

The prototype may require additional Firebase, model, research input and local service configuration. These setup steps have not been integration-tested. Supply your own authorized sample documents and never commit credentials.

## Research poster

See [research materials](docs/README.md). The original poster and evaluation details are pending upload.

## Limitations

This is a research prototype rather than a validated substitute for human grading. Model-generated feedback requires human review. Only use academic documents with appropriate permission.

## Contributors

**Authors:** Julianna, Via (Najma Previa Jati), Quaneisha, Winnie.

**Advisor:** Prof. Pai-Hsiang Chou (周百祥).

## Future work

- Firebase integration for essay storage
- Multimodal parsing of images, equations and tables
- Runtime optimization through Docling improvements
- Retrieval-augmented generation for efficient rule retrieval
