import pytest
from src.engine.memory_bank import MemoryBank

def test_memory_bank_retrieval():
    mb = MemoryBank()
    mb.add_example("Show me all users", "SELECT * FROM users")
    mb.add_example("Count total orders", "SELECT COUNT(*) FROM orders")
    mb.add_example("Find active products", "SELECT * FROM products WHERE status = 'active'")

    # Test exact match
    relevant = mb.get_relevant_examples("Show me all users")
    assert len(relevant) == 1
    assert relevant[0]["sql"] == "SELECT * FROM users"

    # Test semantic similarity
    relevant = mb.get_relevant_examples("How many orders are there?")
    assert len(relevant) > 0
    assert relevant[0]["sql"] == "SELECT COUNT(*) FROM orders"

def test_prompt_injection_formatting():
    mb = MemoryBank()
    mb.add_example("Q1", "SQL1")
    
    prompt = mb.format_prompt_context("Q1")
    assert "Relevant examples:" in prompt
    assert "Q: Q1" in prompt
    assert "A: SQL1" in prompt

def test_empty_memory():
    mb = MemoryBank()
    assert mb.get_relevant_examples("test") == []
    assert mb.format_prompt_context("test") == ""