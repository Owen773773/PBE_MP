import http from "node:http";
import https from "node:https";
import fs from "node:fs";
import zlib from "node:zlib";

const server = new http.Server();

function isLoggedIn(Logincookie){
    return true;
}

server.on("request", (req, res) => {
    const method = req.method;
    const url = req.url;

    console.log(method,url);

    const loggedClient = http.request({
        host: "localhost",
        port: 8081,
        method: "GET",
    });


    if (method === "GET" && (url === "/")) {
        const inputStream = fs.createReadStream("index.html");
        const gzip = zlib.createGzip();

        res.writeHead(200, {
            "transfer-encoding": "text/html",
            "content-encoding": "gzip"
        })

        inputStream.pipe(gzip).pipe(res);
    }
    else if (method === "GET" && url === "/login") {
        const inputStream = fs.createReadStream("login.html");
        const gzip = zlib.createGzip();

        res.writeHead(200, {
            "content-type": "text/html",
            "content-encoding": "gzip"
        })

        inputStream.pipe(gzip).pipe(res);
    }
    else if (method === "GET" && url === "/content1") {
        const unloggedContent = http.request({
            host: "localhost",
            port: 8080,
            method: "GET",
            path: url
        }, (serverRes)=>{
            res.writeHead(serverRes.statusCode, serverRes.headers);
            serverRes.pipe(res);
        });
        unloggedContent.on("end",()=>{
            res.end();
        })
        unloggedContent.end();
    }
    else if (method === "GET") {
        if (!isLoggedIn("")){ //isi dengan cookienya
            res.writeHead(301,{
                "Location": "/"
            })
        };

        const loggedContent = http.request({
            host: "localhost",
            port: 8081,
            method: "GET",
            path: url,
        }, (serverRes)=>{
            res.writeHead(serverRes.statusCode, serverRes.headers);
            serverRes.pipe(res);
        });
        loggedContent.on("end",()=>{
            res.end();
        })
        loggedContent.end();
    }
    else {
        res.writeHead(404, {
            "content-type": "text/plain",
        });

        res.end("Page not found");
    }
});

server.listen(8000);