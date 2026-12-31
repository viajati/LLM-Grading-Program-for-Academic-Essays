# LLM-Assisted Academic Essay Feedback

A research prototype for academic writing assessment using Google Gemini, Python, FastAPI and React.

Developed as an academic research project at National Tsing Hua University (NTHU). The project received first place in a research poster presentation; the poster will be added to the documentation.

## Overview

The system explores how large language models can assist with academic writing by applying writing guidelines, identifying grammar issues and presenting structured feedback for review. It combines experimental notebooks with a web application.

## Architecture

```mermaid
flowchart LR
    A[Essay and writing guidelines] --> B[Document registration]
    B --> C[Gemini analysis]
    C --> D[Structured feedback]
    D --> E[Scoring and review]
    E --> F[Web interface and history]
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

Collaborative academic research; full author credits and individual contributions will be documented from the original poster.
