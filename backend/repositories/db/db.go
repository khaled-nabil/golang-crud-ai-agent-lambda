package db

import (
	"ai-agent/adapters/secrets"
	"context"
	"fmt"
	"net/url"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"
	pgxvec "github.com/pgvector/pgvector-go/pgx"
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

	cfg, err := pgxpool.ParseConfig(dsn)
	if err != nil {
		return nil, fmt.Errorf("postgres parse config")
	}

	cfg.AfterConnect = func(ctx context.Context, conn *pgx.Conn) error {
		return pgxvec.RegisterTypes(ctx, conn)
	}

	pool, err := pgxpool.NewWithConfig(ctx, cfg)
	if err != nil {
		return nil, fmt.Errorf("postgres create connection pool: %w", err)
	}

	if err = pool.Ping(ctx); err != nil {
		pool.Close()
		return nil, fmt.Errorf("postgres ping database: %w", err)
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

func GetConsistentUUID(input string) *pgtype.UUID {
	namespace := uuid.NameSpaceDNS
	generated := uuid.NewSHA1(namespace, []byte(input))

	return &pgtype.UUID{
		Bytes: generated,
		Valid: true,
	}
}
