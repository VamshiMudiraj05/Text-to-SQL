from typing import List, Dict, Any
from fastapi import APIRouter, Query, HTTPException

router = APIRouter(prefix="/api/v1", tags=["suggestions"])

class TrieNode:
    def __init__(self):
        self.children: Dict[str, 'TrieNode'] = {}
        self.is_end_of_word = False
        self.suggestions: List[str] = []

class PrefixTrie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word: str, suggestion: str):
        node = self.root
        for char in word.lower():
            if char not in node.children:
                node.children[char] = TrieNode()
            node = node.children[char]
            if suggestion not in node.suggestions:
                node.suggestions.append(suggestion)
        node.is_end_of_word = True
        if suggestion not in node.suggestions:
            node.suggestions.append(suggestion)

    def search_prefix(self, prefix: str) -> List[str]:
        node = self.root
        for char in prefix.lower():
            if char not in node.children:
                return []
            node = node.children[char]
        return node.suggestions

# Initialize global trie with domain templates
_suggestion_trie = PrefixTrie()

DEFAULT_SUGGESTIONS = [
    "Show all customers from New York",
    "Find total orders placed by customer",
    "List top 5 products by revenue",
    "Get total sales amount per month",
    "Display pending orders with customer details",
    "Count total number of customers",
    "Find orders with status shipped",
    "Retrieve customer names and their email addresses"
]

def _populate_default_trie():
    for sug in DEFAULT_SUGGESTIONS:
        words = sug.split()
        for i in range(1, len(words) + 1):
            prefix = " ".join(words[:i])
            _suggestion_trie.insert(prefix, sug)
            # Also insert individual keyword prefixes
            _suggestion_trie.insert(words[i-1], sug)

_populate_default_trie()

@router.get("/suggestions")
async def get_suggestions(prefix: str = Query(..., min_length=1)) -> Dict[str, Any]:
    """
    Endpoint providing schema-relevant prompt completions and sample questions
    based on active database tables and prefix matching using a Prefix Trie.
    """
    try:
        results = _suggestion_trie.search_prefix(prefix)
        if not results:
            # Fallback fuzzy/partial match
            lower_prefix = prefix.lower()
            results = [sug for sug in DEFAULT_SUGGESTIONS if lower_prefix in sug.lower()]
        
        return {
            "prefix": prefix,
            "suggestions": results[:10]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
