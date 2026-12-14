#!/usr/bin/env python3
"""Local-only Django preview harness for the CipherMail browser client."""

from pathlib import Path
import sys

import django
from django.conf import settings

ROOT = Path(__file__).resolve().parents[1]
PREVIEW_TEMPLATES = ROOT / "tools" / "preview_templates"
PREVIEW_STATIC = ROOT / "tools" / "preview_static"


def configure() -> None:
    if settings.configured:
        return
    settings.configure(
        DEBUG=True,
        SECRET_KEY="ciphermail-local-preview",
        ALLOWED_HOSTS=["*"],
        ROOT_URLCONF=__name__,
        INSTALLED_APPS=["django.contrib.staticfiles"],
        MIDDLEWARE=[],
        TEMPLATES=[
            {
                "BACKEND": "django.template.backends.django.DjangoTemplates",
                "DIRS": [ROOT / "templates", PREVIEW_TEMPLATES],
                "APP_DIRS": False,
                "OPTIONS": {},
            }
        ],
        STATIC_URL="/static/",
        STATICFILES_DIRS=[ROOT / "static", PREVIEW_STATIC],
        STATIC_ROOT=ROOT / ".preview-static",
    )
    django.setup()


from django.http import HttpResponse, HttpResponseRedirect, JsonResponse
from django.shortcuts import render
from django.urls import path
from django.contrib.staticfiles.views import serve as static_serve


def base_context(mode="login"):
    return {
        "free_mail_domain": "demo.email",
        "free_mail_domains": ["demo.email"],
        "closed_mail_domains": [],
        "plus_mail_domains": [],
        "fast_boot": False,
        "mode": mode,
        "home_host": "localhost:8000",
        "paid_open": True,
        "plan_step": False,
        "reset_open": True,
        "site_alert": None,
        "nojs_on": False,
        "invited_share": None,
        "hold_note": False,
        "plan_cards": [],
        "plan_domains": [],
        "plan_pay": "",
        "plan_min": 0,
    }


def ensure_demo(request):
    if "demo" in request.GET:
        return None
    query = request.GET.copy()
    query["demo"] = "1"
    return HttpResponseRedirect(f"{request.path}?{query.urlencode()}")


def inbox(request):
    redirect = ensure_demo(request)
    if redirect:
        return redirect
    return render(request, "mail/inbox.html", base_context())


def signup(request):
    redirect = ensure_demo(request)
    if redirect:
        return redirect
    return render(request, "mail/auth.html", base_context("signup"))


def login(request):
    redirect = ensure_demo(request)
    if redirect:
        return redirect
    return render(request, "mail/auth.html", base_context("login"))


def locked(request, token):
    redirect = ensure_demo(request)
    if redirect:
        return redirect
    return render(request, "mail/locked.html", base_context())


def locked_data(request, token):
    return JsonResponse(
        {
            "from": "Bob <bob@demo.email>",
            "expires": "2099-12-31T23:59:00Z",
            "hint": "本地预览：Bob 发给 Alice 的演示邮件",
            "armored": "-----BEGIN PGP MESSAGE-----\n\nlocal-preview-only\n-----END PGP MESSAGE-----",
        }
    )


def manifest(request):
    return JsonResponse(
        {
            "name": "CipherMail",
            "short_name": "CipherMail",
            "start_url": "/inbox/?demo",
            "display": "standalone",
            "background_color": "#000000",
            "theme_color": "#000000",
            "icons": [
                {"src": "/static/mail/shared/favicon.svg", "sizes": "any", "type": "image/svg+xml"},
                {"src": "/static/mail/app/apple-touch-icon.png", "sizes": "180x180", "type": "image/png"},
            ],
        }
    )


def placeholder(request):
    return HttpResponse(
        "<!doctype html><html lang='zh-CN'><meta charset='utf-8'>"
        "<title>CipherMail 本地预览</title>"
        "<body style='font:16px system-ui;background:#0b0c0e;color:#eee;padding:48px'>"
        "<h1>CipherMail 本地预览</h1><p>此页面属于上游站点，当前仓库未包含对应服务端。</p>"
        "<p><a style='color:#9ab4ff' href='/inbox/?demo'>返回收件箱</a></p></body></html>"
    )


configure()

urlpatterns = [
    path("", lambda request: HttpResponseRedirect("/inbox/?demo")),
    path("inbox/", inbox),
    path("mail/", lambda request: HttpResponseRedirect("/inbox/?demo")),
    path("signup/", signup, name="signup"),
    path("login/", login, name="login"),
    path("locked/<str:token>/", locked),
    path("locked/<str:token>/data", locked_data),
    path("manifest.webmanifest", manifest, name="mail_manifest"),
    path("account/deposit/", placeholder),
    path("pricing/", placeholder),
    path("terms/", placeholder),
    path("privacy/", placeholder),
]

if settings.DEBUG:
    urlpatterns += [
        path("static/<path:path>", static_serve),
    ]


if __name__ == "__main__":
    configure()
    from django.core.management import execute_from_command_line

    execute_from_command_line([sys.argv[0], "runserver", "127.0.0.1:8000", "--noreload"])
