from pydantic import BaseModel, ConfigDict


class CategoryOut(BaseModel):
    """
    Schema for a ticket category reference item.
    """
    category_id: int
    category_name: str

    model_config = ConfigDict(from_attributes=True)
