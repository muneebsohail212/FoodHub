# Database image: PostgreSQL with the FoodHub schema + sample data baked in. Build context: ./database
FROM postgres:16-alpine
ENV POSTGRES_USER=foodie \
    POSTGRES_PASSWORD=foodpass \
    POSTGRES_DB=foodhubdb
COPY init/ /docker-entrypoint-initdb.d/
EXPOSE 5432
