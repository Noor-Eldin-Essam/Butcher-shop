import pg from 'pg'

// Connection settings come from the PGHOST, PGPORT, PGUSER, PGPASSWORD and PGDATABASE variables
const pool = new pg.Pool({ connectionTimeoutMillis: 5000 })

// Without this listener, losing an idle connection would crash the server
pool.on('error', (error) => {
  console.error('Database connection lost:', error.message)
})

export default pool
