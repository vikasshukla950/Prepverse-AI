from app.services.interview_questions import question_for, evaluate_answer


INDIA_COMPANIES = [
    "TCS", "Infosys", "Wipro", "HCLTech", "Tech Mahindra", "LTIMindtree",
    "Mphasis", "Persistent Systems", "Coforge", "L&T Technology Services",
]


def test_indian_company_tracks_have_distinct_questions():
    first_questions = set()
    for company in INDIA_COMPANIES:
        questions = [question_for(company, i)[0] for i in range(5)]
        assert len(set(questions)) == 5
        first_questions.add(questions[0])
        assert evaluate_answer(company, 0, "")["score"] == 0
    assert len(first_questions) == len(INDIA_COMPANIES)


def test_legacy_tcs_selection():
    assert question_for("TCS / Service Majors", 0) == question_for("TCS", 0)
