import http from "node:http";
import https from "node:https";
import crypto from "node:crypto";
import fs from "node:fs";
import zlib from "node:zlib";
import path from "node:path";

const privateKeyPath = path.resolve(import.meta.dirname, "../../certificate/server.key");
const certificatePath = path.resolve(import.meta.dirname, "../../certificate/server.crt");

const server = new https.Server({
    key: fs.readFileSync(privateKeyPath),
    cert: fs.readFileSync(certificatePath),
});

const cookieStorage = new Map();
const sessionDuration = 60;
const USERS = { 
    admin: "1234" 
};

function readCookies(header = ""){
    const cookies = {};

    for (const part of header.split(";")) {
        const i = part.indexOf("=");

        if (i < 0) {
            continue
        };

        cookies[part.slice(0, i).trim()] = part.slice(i + 1).trim();
    }
    return cookies;
}

function isLoggedIn(Logincookie){
    const sid = readCookies(Logincookie).session;
    const expire = cookieStorage.get(sid);

    if(!expire) {
        return false
    };

    if(expire < Date.now()){
        cookieStorage.delete(sid);
        return false;
    }

    return true;
}

server.on("request", (req, res) => {
    const method = req.method;
    const url = req.url;

    console.log(method,url);

    if (method === "GET" && (url === "/")) {
        const inputStream = fs.createReadStream("index.html");
        const gzip = zlib.createGzip();

        res.writeHead(200, {
            "content-type": "text/html",
            "content-encoding": "gzip"
        })

        inputStream.pipe(gzip).pipe(res);
    }
    else if (method === "GET" && url === "/image_proxy.png") {
        const inputStream = fs.createReadStream("image.png");

        res.writeHead(200, {
            "content-type": "image/png",
            // "content-encoding": ""
        })

        inputStream.pipe(res);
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
    else if (method === "GET" && url === "/image_login.jpg") {
        const inputStream = fs.createReadStream("image2.jpg");

        res.writeHead(200, {
            "content-type": "image/jpg",
            // "content-encoding": ""
        })

        inputStream.pipe(res);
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
    else if (method === "GET" && url === "/image_unlogged.png") {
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
    else if (method === "GET") { // logged
        if (!isLoggedIn(req.headers.cookie)){
            res.writeHead(302,{
                "Location" : "/login",
            }); 
            res.end();
            return;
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
    else if(method === "POST" && url === "/login") {
        let body = "";
        
        req.on("data", (chunk) => {
            body += chunk
        });

        req.on("end", () => {
            const params = new URLSearchParams(body);
            const username = params.get("username");
            const password = params.get("password");

            if (USERS[username] === password) {
                const sid = crypto.randomBytes(32).toString("hex");
                cookieStorage.set(sid, Date.now() + sessionDuration * 1000);

                res.writeHead(302, {
                    "Set-Cookie": `session=${sid}; Max-Age=${sessionDuration}; Path=/; Secure; HttpOnly; SameSite=Strict`,
                    "Location": "/content2"
                });
                res.end();
            } else {
                res.writeHead(302, { "Location": "/login" });
                res.end();
            }
        });
    }
    else {
        res.writeHead(404, {
            "content-type": "text/plain",
        });

        res.end("Page not found");
    }
});

server.listen(8000);