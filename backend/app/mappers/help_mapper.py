"""Pure FAQ grouping for help responses."""
from app.models.help_faq import HelpFaq


def to_faq_categories(faqs: list[HelpFaq]) -> list[dict]:
    categories_map: dict[str, list[dict]] = {}
    for f in faqs:
        if f.category not in categories_map:
            categories_map[f.category] = []
        categories_map[f.category].append({
            "faq_id": f.faq_id,
            "q": f.question,
            "a": f.answer,
            "order_index": f.order_index,
            "created_at": f.created_at,
        })

    return [
        {"category": cat, "questions": q_list}
        for cat, q_list in categories_map.items()
    ]

