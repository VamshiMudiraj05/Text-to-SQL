import pytest
from fastapi.testclient import TestClient
from fastapi import FastAPI
from src.api.suggestions import router, PrefixTrie

app = FastAPI()
app.include_router(router)

client = TestClient(app)

def test_prefix_trie_basic():
    trie = PrefixTrie()
    trie.insert("show", "Show all customers")
    trie.insert("customers", "Show all customers")
    
    res_sho = trie.search_prefix("sho")
    assert "Show all customers" in res_sho
    
    res_cust = trie.search_prefix("cust")
    assert "Show all customers" in res_cust

def test_get_suggestions_customer_entity():
    response = client.get("/api/v1/suggestions?prefix=customer")
    assert response.status_code == 200
    data = response.json()
    assert "suggestions" in data
    assert data["prefix"] == "customer"
    suggestions = data["suggestions"]
    assert any("customer" in s.lower() for s in suggestions)

def test_get_suggestions_order_entity():
    response = client.get("/api/v1/suggestions?prefix=order")
    assert response.status_code == 200
    data = response.json()
    assert "suggestions" in data
    assert data["prefix"] == "order"
    suggestions = data["suggestions"]
    assert any("order" in s.lower() for s in suggestions)

def test_get_suggestions_no_match():
    response = client.get("/api/v1/suggestions?prefix=zyxwvu")
    assert response.status_code == 200
    data = response.json()
    assert data["suggestions"] == []
