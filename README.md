# AI Fashion Stylist Agent

An AI-powered shopping assistant that recommends products from the catalog using **RAG (Retrieval-Augmented Generation)**, vector embeddings, and personalized ranking.


## How It Works

1. **Query Enhancement:** Uses recent chat history to carry context into follow-up requests (e.g., category, price, or size refinements).
2. **Semantic Search (RAG):** Queries the Chroma vector store for top candidate products using embeddings.
3. **Keyword & Constraint Filtering:** Validates relevance with keyword matching, then applies price and size filters.
4. **Profile-Aware Ranking:** Scores products based on user profile details (gender, age, height) and ranks the top matches.
5. **LLM Response Generation:** Sends the filtered products and conversation history to the Groq LLM via LangChain to generate a personalized recommendation along with matching `Product IDs`.

## Tech Stack

* **Backend:** FastAPI, SQLAlchemy (SQLite)
* **Orchestration:** LangGraph & LangChain
* **LLM:** Groq
* **Vector Store & RAG:** Chroma (`langchain-chroma`) with product embeddings

## Setup & Usage

1. Configure your environment variables (including `GROQ_API_KEY`).
2. Go to the `backend` directory and install dependencies:

   ```bash
   pip install -r requirements.txt
   ```
3. Start the  server:

   ```bash
   python -m uvicorn app.main:app --reload
   ```

4. Go to Frontend directory and install dependencies:

   ```bash
   npm install
   ```
5. Start the frontend:

   ```bash
   npm run start
   ```

6. To Login as a Retailer, use the following credentials:

   ```
   Email: fashionhub@demo.com
   Password: 12345678
   ```

7. We already have dummy products db and embeddings in the backend, so you can start chatting with the AI Stylist Agent right away! Just register a new account.

# Screenshots

![AI Stylist Customer Page Demo](https://github.com/Ayushsinha106/AiStylist/blob/main/backend/app/static/CustomerHomePage.png)
![AI Stylist Agent Chat Demo](https://github.com/Ayushsinha106/AiStylist/blob/main/backend/app/static/chatImage.png)
![AI Stylist Retailer Home Page Demo](https://github.com/Ayushsinha106/AiStylist/blob/main/backend/app/static/RetailerHomePage.png)
![AI Stylist Product Insights Demo](https://github.com/Ayushsinha106/AiStylist/blob/main/backend/app/static/ProductInsights.png)
