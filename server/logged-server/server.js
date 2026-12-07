import http from "node:http";
import fs from "node:fs";
import zlib from "node:zlib";

const server = new http.Server();

server.on("request", (req, res) => {
    const method = req.method;
    const url = req.url;

    if (method === "GET" && (url === "/content2")) {
        const inputStream = fs.createReadStream("index.html");
        const gzip = zlib.createGzip();


        res.writeHead(200, {
            "transfer-encoding": "text/html",
            "content-encoding": "gzip"
        })

        inputStream.pipe(gzip).pipe(res);
    }
    else if (method === "GET" && url === "/content3") {
        const inputStream = fs.createReadStream("about.html");
        const gzip = zlib.createGzip();

        res.writeHead(200, {
            "content-type": "text/html",
            "content-encoding": "gzip"
        })

        inputStream.pipe(gzip).pipe(res);
    }
    else if (method === "GET" && url === "/image_logged.png") {
        const inputStream = fs.createReadStream("image.png");

        res.writeHead(200, {
            "content-type": "image/png",
        })

        inputStream.pipe(res);
    }
    else if (method === "GET" && url === "/image_logged_about.jpg") {
        const inputStream = fs.createReadStream("image2.jpg");

        res.writeHead(200, {
            "content-type": "image/jpg",
        })

        inputStream.pipe(res);
    }
    else {
        res.writeHead(404, {
            "content-type": "text/plain",
        });

        res.end("Page not found");
    }
});

server.listen(8081);