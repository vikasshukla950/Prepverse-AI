"""Extract only evidence present in a resume and compare it to role criteria."""
import io
import re
from pathlib import Path

SKILLS = [
    "Python", "Java", "JavaScript", "TypeScript", "C++", "C#", "Go", "Rust",
    "React", "Next.js", "Angular", "Vue", "Node.js", "Express", "FastAPI",
    "Django", "Flask", "Spring Boot", ".NET", "SQL", "PostgreSQL", "MySQL",
    "MongoDB", "Redis", "Docker", "Kubernetes", "AWS", "Azure", "GCP",
    "Git", "CI/CD", "REST", "GraphQL", "HTML", "CSS", "Linux", "Figma",
    "Excel", "Power BI", "Tableau", "Pandas", "NumPy", "TensorFlow", "PyTorch",
    "Machine Learning", "Statistics", "Data Structures", "Algorithms",
    "System Design", "Testing", "Agile", "Product Management", "User Research",
    "Prototyping", "Communication", "Project Management",
]
ROLE_REQUIREMENTS = [
    (r"frontend|front.end|ui engineer", ["JavaScript", "TypeScript", "React", "HTML", "CSS", "Testing"]),
    (r"backend|back.end", ["Python", "Java", "SQL", "REST", "Docker", "Testing"]),
    (r"data analyst|business analyst", ["SQL", "Excel", "Python", "Statistics", "Power BI", "Tableau"]),
    (r"data scientist|machine learning|ml engineer", ["Python", "Statistics", "Machine Learning", "Pandas", "NumPy", "PyTorch"]),
    (r"devops|cloud engineer", ["Linux", "Docker", "Kubernetes", "AWS", "CI/CD", "Git"]),
    (r"ux|product designer|ui designer", ["Figma", "User Research", "Prototyping", "Communication"]),
    (r"product manager", ["Product Management", "User Research", "Statistics", "Communication", "Agile"]),
    (r"software|sde|full.stack|developer", ["Data Structures", "Algorithms", "Git", "SQL", "Testing"]),
]


def has_term(text, term):
    return bool(re.search(r"(?<![\w+#])" + re.escape(term) + r"(?![\w+#])", text, re.I))


def extract_text(content, filename):
    ext = Path(filename or "").suffix.lower()
    if ext == ".pdf":
        from pypdf import PdfReader
        reader = PdfReader(io.BytesIO(content))
        if reader.is_encrypted:
            raise ValueError("Password-protected PDFs are not supported.")
        return "\n".join(page.extract_text() or "" for page in reader.pages)
    if ext == ".docx":
        from docx import Document
        doc = Document(io.BytesIO(content))
        lines = [p.text for p in doc.paragraphs]
        for table in doc.tables:
            for row in table.rows:
                lines.extend(cell.text for cell in row.cells)
        return "\n".join(lines)
    if ext == ".txt":
        return content.decode("utf-8-sig")
    raise ValueError("Upload a PDF, DOCX or UTF-8 TXT file.")


def analyze_resume(text, role, description=""):
    skills = [skill for skill in SKILLS if has_term(text, skill)]
    requirements = [skill for skill in SKILLS if has_term(description, skill)] if description.strip() else []
    source = "Job description" if requirements else "Role reference"
    if not requirements:
        requirements = next((items for pattern, items in ROLE_REQUIREMENTS if re.search(pattern, role, re.I)), [])
    matched = [s for s in requirements if has_term(text, s)]
    missing = [s for s in requirements if s not in matched]
    score = round(100 * len(matched) / len(requirements)) if requirements else None
    headings = {
        "Experience": r"(?:professional |work |employment )?experience|employment history",
        "Education": r"education|academic background",
        "Skills": r"(?:technical |core )?skills|technologies",
        "Projects": r"(?:personal |academic |selected )?projects",
    }
    sections = [name for name, pattern in headings.items()
                if re.search(r"^\s*(?:" + pattern + r")\s*[:\-]?\s*$", text, re.I | re.M)]
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    section_details = {}
    current = None
    for line in lines:
        heading = next((name for name, pattern in headings.items()
                        if re.fullmatch(r"(?:" + pattern + r")\s*:?", line, re.I)), None)
        if heading:
            current = heading
            section_details.setdefault(current, [])
        elif current and len(section_details[current]) < 8:
            section_details[current].append(line[:300])
    evidence = [{"skill": s, "excerpt": next((line[:240] for line in lines if has_term(line, s)), "")} for s in matched]
    return {"target_role": role, "skills": skills, "sections": sections, "section_details": section_details, "projects": [],
            "matched_keywords": matched, "missing_keywords": missing, "evidence": evidence,
            "score": score, "score_basis": source, "word_count": len(text.split()),
            "recommendations": (["Add evidence for " + s + " if you have that experience." for s in missing]
                                + ["Consider a clear " + s + " section." for s in headings if s not in sections])}
