# FinAgent Project

This is the FinAgent project, containing a frontend (Next.js) and a backend (FastAPI).

## Prerequisites
- [Node.js](https://nodejs.org/) (for frontend)
- [Python 3.8+](https://www.python.org/) (for backend)

## Backend Setup & Running (Windows)

1. **Navigate to the backend directory:**
   ```bash
   cd finagent/backend
   ```

2. **Create a virtual environment:**
   ```bash
   python -m venv venv
   ```

3. **Activate the virtual environment:**
   ```bash
   venv\Scripts\activate
   ```

4. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

5. **Environment Variables:**
   - Copy the `.env.example` file and rename it to `.env` (or run `copy .env.example .env` in the terminal).
   - Open the `.env` file and add your required API keys.

6. **Run the FastAPI server:**
   ```bash
   uvicorn main:app --reload
   ```
   The backend API will run at `http://localhost:8000`. You can view the interactive API docs at `http://localhost:8000/docs`.

*(Note: On Mac/Linux, you would use `source venv/bin/activate` instead of `venv\Scripts\activate`, or you can simply run `./start.sh`)*

## Frontend Setup & Running

1. **Navigate to the frontend directory:**
   ```bash
   cd finagent/frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   The frontend application will start up, usually on `http://localhost:3000`.
