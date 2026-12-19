pip freeze > requirements.txt

создание пользователя СИД скриптом - python -m app.scripts.create_admin
uvicorn app.main:app --reload
alembic init app/migrations # Инициализируем Alembic, чтобы создать структуру для миграций.
alembic init -t async app/migrations # Инициализируем Alembic, чтобы создать структуру для миграций. (Async)
alembic revision --autogenerate -m "Create categories and products tables"
alembic upgrade head
