
const http = require("node:http");
const fs = require("node:fs/promises");
async function readUsers() {
    const data = await fs.readFile("users.json", "utf-8");
    return JSON.parse(data);
}

   async function saveusers(users) {
    const data = JSON.stringify(users);
    await fs.writeFile("users.json", data);
}

function getRequestBody(req) {
    return new Promise((resolve, reject) => {
        let body = "";
  req.on("data", (chunk) => {
            body += chunk;
        });
        req.on("end", () => {
            try {
                resolve(JSON.parse(body));
            } catch (error) {
                reject(error);
            }
        });

        req.on("error", reject);
    });
}
function sendResponse(res, statusCode, data) {
    res.writeHead(statusCode, {
        "Content-Type": "application/json"
    });
    res.end(JSON.stringify(data));
}
async function handleRequest(req, res) {
    try {
        const users = await readUsers();

        if (req.method === "POST" && req.url === "/user") {
            const newUser = await getRequestBody(req);

            if (
                newUser.name === undefined ||
                newUser.age === undefined ||
                newUser.email === undefined
            ) {
                return sendResponse(res, 400, {
                    message: "Name, age and email are required"
                });
            }

            for (const id in users) {
                if (users[id].email === newUser.email) {
                    return sendResponse(res, 409, {
                        message: "Email already exists"
                    });
                }
            }

            let newId = 1;

            for (const id in users) {
                if (Number(id) >= newId) {
                    newId = Number(id) + 1;
                }
            }

            users[newId] = newUser;

            await saveusers(users);

            return sendResponse(res, 201, {
                message: "User added successfully",
                id: newId,
                user: newUser
            });
        }
        const userMatch = req.url.match(/^\/user\/([^/]+)$/);

        if (req.method === "GET" && userMatch) {
            const id = userMatch[1];

            if (!users[id]) {
                return sendResponse(res, 404, {
                    message: "User not found"
                });
            }
            return sendResponse(res, 200, {
                user: users[id]
            });
        }

        if (req.method === "PATCH" && userMatch) {
            const id = userMatch[1];

            if (!users[id]) {
                return sendResponse(res, 404, {
                    message: "User not found"
                });
            }

            const updatedData = await getRequestBody(req);

            if (updatedData.email) {
                for (const otherId in users) {
                    if (
                        otherId !== id &&
                        users[otherId].email === updatedData.email
                    ) {
                        return sendResponse(res, 409, {
                            message: "Email already exists"
                        });
                    }
                }
            }

            Object.assign(users[id], updatedData);

            await saveusers(users);

            return sendResponse(res, 200, {
                message: "User updated successfully",
                user: users[id]
            });
        }

        if (req.method === "DELETE" && userMatch) {
            const id = userMatch[1];

            if (!users[id]) {
                return sendResponse(res, 404, {
                    message: "User not found"
                });
            }

            delete users[id];

            await saveusers(users);

            return sendResponse(res, 200, {
                message: "User deleted successfully"
            });
        }

        if (req.method === "GET" && req.url === "/user") {
            return sendResponse(res, 200, {
                users: users
            });
        }

        return sendResponse(res, 404, {
            message: "Route not found"
        });

    } catch (error) {
        return sendResponse(res, 400, {
            message: "Invalid request or server error",
            error: error.message
        });
    }
}
const server = http.createServer((req, res) => {
    handleRequest(req, res);
});

server.listen(3000, () => {
    console.log("Server is running on port 3000");
});
