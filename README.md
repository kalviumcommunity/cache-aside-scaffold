
### Results (before → after)

| Endpoint | req/s before | req/s after | p50 before → after | p99 before → after |
|---|---:|---:|---|---|
| `GET /posts/feed` | 805 | 832 | 56.4ms → 53.5ms | 141.3ms → 132.7ms |
| `GET /users/:id` | 774 | 764 | 59.6ms → 60.9ms | 111.4ms → 131.2ms |

### Benchmark configuration

- Total requests per test: 2,000
- Concurrency: 50

### Observations

The feed endpoint showed a small improvement in throughput and latency after caching.

The user profile endpoint showed similar throughput, with slightly higher latency after caching.

The results demonstrate that caching was implemented, but the measured performance improvement was limited under this test configuration.
