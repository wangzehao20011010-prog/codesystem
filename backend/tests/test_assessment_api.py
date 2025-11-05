from services import thinking_engine as thinking_engine_module
from services.thinking_engine import ThinkingAssessmentResult, DimensionScore, ThinkingDimension

class StubEngine:
    async def assess_coding_thinking(self, code, problem_context):
        dims = [
            DimensionScore(dimension=ThinkingDimension.PROBLEM_ABSTRACTION, score=70, max_score=100, feedback="ok", suggestions=[], level="advanced"),
            DimensionScore(dimension=ThinkingDimension.ALGORITHM_SELECTION, score=65, max_score=100, feedback="ok", suggestions=[], level="advanced"),
            DimensionScore(dimension=ThinkingDimension.MODEL_INTERPRETATION, score=60, max_score=100, feedback="ok", suggestions=[], level="intermediate"),
            DimensionScore(dimension=ThinkingDimension.ETHICAL_REASONING, score=55, max_score=100, feedback="ok", suggestions=[], level="intermediate"),
        ]
        return ThinkingAssessmentResult(
            overall_score=67.5,
            dimensions=dims,
            ai_analysis=None,
            code_quality={"readability": 0.8, "efficiency": 0.7, "maintainability": 0.6, "innovation": 0.5},
            recommendations=["improve tests"],
            processing_time=0.01,
        )


def test_assess_thinking(monkeypatch, client):
    # 替换评估引擎为桩对象，避免外部调用
    monkeypatch.setattr(thinking_engine_module, "get_thinking_engine", lambda: StubEngine())

    payload = {"code": "def f():\n    return 1\n", "problem_id": 123, "language": "python"}
    resp = client.post("/api/assessment/thinking", json=payload)
    assert resp.status_code == 200
    data = resp.json()
    assert "overall_score" in data
    assert data["user_id"] == 1
    assert isinstance(data["dimensions"], list) and len(data["dimensions"]) == 4


def test_get_progress(client):
    resp = client.get("/api/assessment/progress")
    assert resp.status_code == 200
    data = resp.json()
    assert data["user_id"] == 1
    assert "dimension_progress" in data