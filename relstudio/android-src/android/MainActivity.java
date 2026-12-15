package com.relstudio.videos;

import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.SocketTimeoutException;
import java.net.URL;
import java.util.HashMap;
import java.util.Iterator;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

public class MainActivity extends Activity {

    private static final String HOST = "appassets.androidplatform.net";
    private static final String BASE = "https://" + HOST + "/";
    private static final int REQ_FILE = 1001;

    private WebView web;
    private ValueCallback<Uri[]> fileCallback;
    private final Handler ui = new Handler(Looper.getMainLooper());
    private final Map<String, SaveJob> jobs = new HashMap<String, SaveJob>();
    private final Map<String, HttpURLConnection> httpJobs = new HashMap<String, HttpURLConnection>();

    private static class SaveJob {
        File tmp;
        FileOutputStream out;
        String name;
        String mime;
        String mode;
    }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        web.setLayoutParams(new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(web);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setJavaScriptCanOpenWindowsAutomatically(false);
        s.setSupportMultipleWindows(false);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setTextZoom(100);

        web.addJavascriptInterface(new Bridge(), "AndroidBridge");
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new Chrome());
        web.setDownloadListener(new android.webkit.DownloadListener() {
            @Override
            public void onDownloadStart(String url, String ua, String cd, String mime, long len) {
                openExternal(url);
            }
        });

        web.loadUrl(BASE + "index.html");
    }

    private class Client extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req) {
            Uri u = req.getUrl();
            if (u == null || !HOST.equals(u.getHost())) return null;
            String path = u.getPath();
            if (path == null || path.equals("/") || path.isEmpty()) path = "/index.html";
            String rel = path.startsWith("/") ? path.substring(1) : path;
            try {
                InputStream in = getAssets().open("web/" + rel);
                Map<String, String> h = new HashMap<String, String>();
                h.put("Access-Control-Allow-Origin", "*");
                h.put("Cache-Control", "no-cache");
                return new WebResourceResponse(mimeOf(rel), "utf-8", 200, "OK", h, in);
            } catch (Exception e) {
                if (rel.indexOf('.') < 0) {
                    try {
                        InputStream in = getAssets().open("web/index.html");
                        Map<String, String> h = new HashMap<String, String>();
                        h.put("Access-Control-Allow-Origin", "*");
                        return new WebResourceResponse("text/html", "utf-8", 200, "OK", h, in);
                    } catch (Exception ignored) { }
                }
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null, null);
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
            Uri u = req.getUrl();
            if (u != null && HOST.equals(u.getHost())) return false;
            if (u != null) openExternal(u.toString());
            return true;
        }

        @Override
        public void onPageFinished(WebView v, String url) {
            injectBridge();
        }
    }

    private void injectBridge() {
        try {
            InputStream in = getAssets().open("web/bridge.js");
            java.io.ByteArrayOutputStream bo = new java.io.ByteArrayOutputStream();
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
            in.close();
            String js = new String(bo.toByteArray(), "UTF-8");
            web.evaluateJavascript(js, null);
        } catch (Exception e) {
            toast("مشكلة في تحميل الجسر: " + e.getMessage());
        }
    }

    private static String mimeOf(String p) {
        String x = p.toLowerCase(Locale.US);
        if (x.endsWith(".html")) return "text/html";
        if (x.endsWith(".js") || x.endsWith(".mjs")) return "text/javascript";
        if (x.endsWith(".css")) return "text/css";
        if (x.endsWith(".json") || x.endsWith(".webmanifest")) return "application/manifest+json";
        if (x.endsWith(".png")) return "image/png";
        if (x.endsWith(".jpg") || x.endsWith(".jpeg")) return "image/jpeg";
        if (x.endsWith(".svg")) return "image/svg+xml";
        if (x.endsWith(".woff2")) return "font/woff2";
        return "application/octet-stream";
    }

    private class Chrome extends WebChromeClient {
        @Override
        public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams params) {
            if (fileCallback != null) { fileCallback.onReceiveValue(null); }
            fileCallback = cb;
            try {
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                String[] types = params.getAcceptTypes();
                StringBuilder all = new StringBuilder();
                if (types != null) for (String t : types) if (t != null && t.length() > 0) all.append(t).append(",");
                String joined = all.toString();
                if (joined.contains("image") && joined.contains("video")) {
                    i.setType("*/*");
                    i.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"image/*", "video/*"});
                } else if (joined.contains("image")) {
                    i.setType("image/*");
                } else if (joined.contains("video")) {
                    i.setType("video/*");
                } else {
                    i.setType("*/*");
                }
                if (params.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) {
                    i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                }
                startActivityForResult(Intent.createChooser(i, "اختار الملف"), REQ_FILE);
            } catch (Exception e) {
                fileCallback = null;
                toast("مش لاقي تطبيق يفتح الملفات.");
                return false;
            }
            return true;
        }
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        if (req == REQ_FILE) {
            Uri[] out = null;
            if (res == RESULT_OK && data != null) {
                if (data.getClipData() != null) {
                    int n = data.getClipData().getItemCount();
                    out = new Uri[n];
                    for (int k = 0; k < n; k++) out[k] = data.getClipData().getItemAt(k).getUri();
                } else if (data.getData() != null) {
                    out = new Uri[]{data.getData()};
                }
            }
            if (fileCallback != null) {
                fileCallback.onReceiveValue(out);
                fileCallback = null;
            }
            return;
        }
        super.onActivityResult(req, res, data);
    }

    @Override
    public void onBackPressed() {
        if (web != null && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        try { if (web != null) { web.destroy(); } } catch (Exception ignored) { }
        super.onDestroy();
    }

    private void toast(final String m) {
        ui.post(new Runnable() {
            @Override
            public void run() {
                try { Toast.makeText(MainActivity.this, m, Toast.LENGTH_SHORT).show(); } catch (Exception ignored) { }
            }
        });
    }

    private void openExternal(final String url) {
        ui.post(new Runnable() {
            @Override
            public void run() {
                try {
                    Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(i);
                } catch (Exception e) {
                    toast("مش قادر يفتح الرابط.");
                }
            }
        });
    }

    private class Bridge {

        @JavascriptInterface
        public String beginFile(String name, String mime, String mode) {
            try {
                String id = UUID.randomUUID().toString();
                SaveJob j = new SaveJob();
                j.name = (name == null || name.trim().isEmpty()) ? "file" : name.trim();
                j.mime = (mime == null || mime.trim().isEmpty()) ? "application/octet-stream" : mime.trim();
                j.mode = "share".equals(mode) ? "share" : "download";
                j.tmp = new File(getCacheDir(), "rs-" + id + ".part");
                j.out = new FileOutputStream(j.tmp);
                synchronized (jobs) { jobs.put(id, j); }
                return id;
            } catch (Exception e) {
                return "ERR:" + e.getMessage();
            }
        }

        @JavascriptInterface
        public void writeChunk(String id, String b64) {
            SaveJob j;
            synchronized (jobs) { j = jobs.get(id); }
            if (j == null || j.out == null) return;
            try {
                byte[] bytes = Base64.decode(b64, Base64.DEFAULT);
                j.out.write(bytes);
            } catch (Exception e) {
                // keep going; finishFile reports failure if the file is short
            }
        }

        @JavascriptInterface
        public String finishFile(String id) {
            SaveJob j;
            synchronized (jobs) { j = jobs.remove(id); }
            if (j == null) return "ERR:no job";
            try {
                if (j.out != null) { j.out.flush(); j.out.close(); }
                long size = j.tmp.length();
                Uri uri = publish(j.tmp, j.name, j.mime);
                if (uri == null) { j.tmp.delete(); return "ERR:publish"; }
                j.tmp.delete();
                if ("share".equals(j.mode)) {
                    shareUri(uri, j.mime);
                    return "shared";
                }
                toast("اتحفظ في التنزيلات/RelStudio — " + human(size));
                return uri.toString();
            } catch (Exception e) {
                try { j.tmp.delete(); } catch (Exception ignored) { }
                toast("الحفظ فشل: " + e.getMessage());
                return "ERR:" + e.getMessage();
            }
        }

        @JavascriptInterface
        public void abortFile(String id) {
            SaveJob j;
            synchronized (jobs) { j = jobs.remove(id); }
            if (j == null) return;
            try { if (j.out != null) j.out.close(); } catch (Exception ignored) { }
            try { j.tmp.delete(); } catch (Exception ignored) { }
        }

        @JavascriptInterface
        public void httpRequest(final String id, final String method, final String url,
                                final String headersJson, final String body, final int timeoutMs) {
            Thread t = new Thread(new Runnable() {
                @Override
                public void run() {
                    runHttp(id, method, url, headersJson, body, timeoutMs);
                }
            });
            t.setDaemon(true);
            t.start();
        }

        @JavascriptInterface
        public void httpCancel(String id) {
            HttpURLConnection c;
            synchronized (httpJobs) { c = httpJobs.remove(id); }
            try { if (c != null) c.disconnect(); } catch (Exception ignored) { }
        }

        @JavascriptInterface
        public void toast(String m) {
            MainActivity.this.toast(m);
        }

        @JavascriptInterface
        public void openUrl(String u) {
            if (u != null && u.length() > 0) openExternal(u);
        }

        @JavascriptInterface
        public void shareText(String t) {
            if (t == null) return;
            ui.post(new Runnable() {
                @Override
                public void run() {
                    try {
                        Intent i = new Intent(Intent.ACTION_SEND);
                        i.setType("text/plain");
                        i.putExtra(Intent.EXTRA_TEXT, t);
                        startActivity(Intent.createChooser(i, "شارك"));
                    } catch (Exception ignored) { }
                }
            });
        }
    }

    private void deliver(final String id, final JSONObject payload) {
        ui.post(new Runnable() {
            @Override
            public void run() {
                try {
                    String js = "window.__rsHttpDone&&window.__rsHttpDone(\"" + id + "\"," + payload.toString() + ")";
                    web.evaluateJavascript(js, null);
                } catch (Exception ignored) { }
            }
        });
    }

    private void runHttp(String id, String method, String url, String headersJson, String body, int timeoutMs) {
        long t0 = System.currentTimeMillis();
        int limit = Math.max(3000, timeoutMs);
        HttpURLConnection c = null;
        try {
            c = (HttpURLConnection) new URL(url).openConnection();
            synchronized (httpJobs) { httpJobs.put(id, c); }
            c.setConnectTimeout(limit);
            c.setReadTimeout(limit);
            c.setRequestMethod(method == null ? "GET" : method);
            c.setInstanceFollowRedirects(true);
            c.setUseCaches(false);
            c.setRequestProperty("Accept", "application/json");
            if (headersJson != null && headersJson.length() > 2) {
                JSONObject h = new JSONObject(headersJson);
                Iterator<String> it = h.keys();
                while (it.hasNext()) {
                    String k = it.next();
                    c.setRequestProperty(k, h.optString(k));
                }
            }
            if (body != null && !body.isEmpty()) {
                byte[] bytes = body.getBytes("UTF-8");
                c.setDoOutput(true);
                c.setFixedLengthStreamingMode(bytes.length);
                OutputStream os = c.getOutputStream();
                os.write(bytes);
                os.flush();
                os.close();
            }
            long tConn = System.currentTimeMillis();
            int code = c.getResponseCode();
            long tHdr = System.currentTimeMillis();
            InputStream in = null;
            try { in = (code >= 400) ? c.getErrorStream() : c.getInputStream(); } catch (Exception e) { in = null; }
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            if (in != null) {
                byte[] buf = new byte[16384];
                int n;
                while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
                in.close();
            }
            long tEnd = System.currentTimeMillis();
            JSONObject r = new JSONObject();
            r.put("status", code);
            r.put("body", bo.toString("UTF-8"));
            r.put("ms", tEnd - t0);
            r.put("connectMs", tConn - t0);
            r.put("headersMs", tHdr - t0);
            r.put("bytes", bo.size());
            r.put("via", "native");
            deliver(id, r);
        } catch (SocketTimeoutException e) {
            JSONObject r = new JSONObject();
            try {
                r.put("status", 0);
                r.put("error", "timeout");
                r.put("detail", String.valueOf(e.getMessage()));
                r.put("ms", System.currentTimeMillis() - t0);
                r.put("via", "native");
            } catch (Exception ignored) { }
            deliver(id, r);
        } catch (Exception e) {
            JSONObject r = new JSONObject();
            try {
                r.put("status", 0);
                r.put("error", "network");
                r.put("detail", e.getClass().getSimpleName() + ": " + String.valueOf(e.getMessage()));
                r.put("ms", System.currentTimeMillis() - t0);
                r.put("via", "native");
            } catch (Exception ignored) { }
            deliver(id, r);
        } finally {
            synchronized (httpJobs) { httpJobs.remove(id); }
            try { if (c != null) c.disconnect(); } catch (Exception ignored) { }
        }
    }

    private Uri publish(File src, String name, String mime) {
        try {
            ContentValues cv = new ContentValues();
            cv.put(MediaStore.Downloads.DISPLAY_NAME, name);
            cv.put(MediaStore.Downloads.MIME_TYPE, mime);
            cv.put(MediaStore.Downloads.RELATIVE_PATH, "Download/RelStudio");
            cv.put(MediaStore.Downloads.IS_PENDING, 1);
            Uri uri = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
            if (uri == null) return null;
            OutputStream os = getContentResolver().openOutputStream(uri);
            if (os == null) { getContentResolver().delete(uri, null, null); return null; }
            FileInputStream in = new FileInputStream(src);
            byte[] buf = new byte[65536];
            int n;
            while ((n = in.read(buf)) > 0) os.write(buf, 0, n);
            in.close();
            os.flush();
            os.close();
            cv.clear();
            cv.put(MediaStore.Downloads.IS_PENDING, 0);
            getContentResolver().update(uri, cv, null, null);
            return uri;
        } catch (Exception e) {
            toast("الحفظ فشل: " + e.getMessage());
            return null;
        }
    }

    private void shareUri(final Uri uri, final String mime) {
        ui.post(new Runnable() {
            @Override
            public void run() {
                try {
                    Intent i = new Intent(Intent.ACTION_SEND);
                    i.setType(mime);
                    i.putExtra(Intent.EXTRA_STREAM, uri);
                    i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    startActivity(Intent.createChooser(i, "شارك الفيديو"));
                } catch (Exception e) {
                    toast("المشاركة مش متاحة. الفيديو اتحفظ في التنزيلات.");
                }
            }
        });
    }

    private static String human(long b) {
        if (b > 1048576) return String.format(Locale.US, "%.1f MB", b / 1048576.0);
        if (b > 1024) return (b / 1024) + " KB";
        return b + " B";
    }
}
