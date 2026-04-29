package db

import (
	"ai-agent/adapters/secrets"
	"context"
	"fmt"
	"net/url"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

type (
	PostgresRepo struct {
		agent *pgxpool.Pool
	}
)

func NewPostgresRepo(config *secrets.AppConfig) (*PostgresRepo, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()

	dsn := fmt.Sprintf(
		"postgres://%s:%s@%s:%s/%s",
		url.QueryEscape(config.DBUser),
		url.QueryEscape(config.DBPassword),
		config.DBHost,
		config.DBPort,
		config.DBName,
	)

	pool, err := pgxpool.New(ctx, dsn)
	if err != nil {
		return nil, fmt.Errorf("failed to create connection pool: %w", err)
	}

	if err = pool.Ping(ctx); err != nil {
		pool.Close()
		return nil, fmt.Errorf("failed to ping database: %w", err)
	}

	return &PostgresRepo{
		agent: pool,
	}, nil
}

func (r *PostgresRepo) Close() error {
	if r.agent != nil {
		r.agent.Close()
	}
	return nil
}
