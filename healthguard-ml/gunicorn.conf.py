"""
HealthGuard ML — Gunicorn configuration
Run: gunicorn -c gunicorn.conf.py app:app
"""
bind        = "0.0.0.0:5000"
workers     = 2
worker_class= "sync"
timeout     = 60
keepalive   = 5
accesslog   = "-"
errorlog    = "-"
loglevel    = "info"
preload_app = True           # load model once, share across workers
