# RAG Textbooks Data Structure

This directory (`textbooks/`) contains the structured data for the RAG system, designed for high accuracy and context-aware retrieval.

## Folder Structure

### 1. Root Level
- `ncert/`: Primary backbone content.
- `state_boards/`: Delta content for specific state boards (only differences from NCERT).
- `metadata/`: shared graphs and syllabus maps.

### 2. NCERT Structure
`textbooks/ncert/grade_{N}/{subject}/{chapter_folder}/`

Inside each chapter folder:
- **`content.txt`**: The textbook content chunked by paragraphs.
- **`concepts.json`**: Metadata about concepts (difficulty, exam weight).
- **`examples.json`**: Context-specific examples (e.g., rural context).
- **`teacher_notes.json`**: Pedagogical tips.
- **`diagrams.json`**: Prompts for generating or retrieving diagrams.

### 3. State Board Structure
`textbooks/state_boards/{state}/grade_{N}/{subject}/{chapter_folder}/`

Contains only deltas:
- **`delta.txt`**: Content specific to the state board that differs from NCERT.
- **`local_terms.json`**: Local terminology overrides.

### 4. Metadata
- `concept_graph.json`: Relationships between concepts.
- `syllabus_map.json`: Mapping of curriculum.

## Usage
The RAG ingestion pipeline should iterate through these folders, reading the JSON metadata to tag the text chunks in `content.txt` before uploading to the vector database.
