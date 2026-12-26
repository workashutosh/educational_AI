"""
Enqueue Celery tasks without ever leaving work stranded.

If the broker is unreachable (Redis down, misconfigured, restarting), the task
runs in a background thread of the current process instead, so an upload
never sits at "Waiting" forever and the request never hangs.
"""
from __future__ import annotations

import logging
import threading

from django.db import close_old_connections

logger = logging.getLogger(__name__)


def _run_locally(task, args: tuple, kwargs: dict) -> None:
    try:
        task.apply(args=args, kwargs=kwargs)
    except Exception:
        logger.exception("Local fallback run of %s failed", task.name)
    finally:
        close_old_connections()


def enqueue(task, *args, **kwargs) -> None:
    try:
        task.apply_async(args=args, kwargs=kwargs)
        return
    except Exception as exc:
        logger.warning(
            "Broker unavailable for %s (%s) — running it in-process instead",
            task.name,
            exc.__class__.__name__,
        )
    threading.Thread(
        target=_run_locally,
        args=(task, args, kwargs),
        name=f"fallback-{task.name}",
        daemon=True,
    ).start()
