#include "crow_all.h"
#include "asio.hpp"
#include <string>
#include <iostream>
#include <ctime>
#include <sstream>
#include <iomanip>
#include <algorithm>
#include <vector>
#include <mutex>
#include <chrono>

using namespace std;

// ─────────────────────────────────────────
// CONSTANTS
// ─────────────────────────────────────────
const int MAX_USERS = 10;
const int MAX_DOCS = 20;
const int MAX_COMMENTS = 5;

// ─────────────────────────────────────────
// STRUCTS
// ─────────────────────────────────────────
class User {
public:
    string name, email, password, role;
    bool active;
};

class Comment {
public:
    string author, text;
    bool used;
};

class Document {
public:
    int id;
    string title, description, filename, uploaded_by, status;
    string created_at;   // ✅ added
    Comment comments[MAX_COMMENTS];
    int comment_count;
    bool active;
};

// ─────────────────────────────────────────
// GLOBAL DATA
// ─────────────────────────────────────────
User users[MAX_USERS];
Document docs[MAX_DOCS];

int user_count = 0;
int doc_count = 0;
int doc_id_counter = 1;

// ─────────────────────────────────────────
// SEED DATA
// ─────────────────────────────────────────
void seedUsers() {
    users[0] = {"Admin User","admin@portal.com","admin123","admin",true};
    users[1] = {"Acme Corp","client@acme.com","client123","client",true};
    user_count = 2;
}

void seedDocuments() {
    docs[0].id = doc_id_counter++;
    docs[0].title = "Q1 Campaign Proposal";
    docs[0].description = "Marketing campaign plan";
    docs[0].filename = "q1.pdf";
    docs[0].uploaded_by = "Admin User";
    docs[0].status = "pending";  // ✅ fixed
    docs[0].created_at = "2026-04-08"; // ✅ added
    docs[0].comment_count = 0;
    docs[0].active = true;

    for(int j=0;j<MAX_COMMENTS;j++){
        docs[0].comments[j].used = false;
    }

    doc_count = 1;
}

// ─────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────
int findDocById(int id) {
    for (int i = 0; i < MAX_DOCS; i++) {
        if (docs[i].active && docs[i].id == id)
            return i;
    }
    return -1;
}

// ─────────────────────────────────────────
// MAIN SERVER
// ─────────────────────────────────────────
int main() {

    // initialize memory
    for(int i=0;i<MAX_USERS;i++) users[i].active = false;
    for(int i=0;i<MAX_DOCS;i++) docs[i].active = false;

    seedUsers();
    seedDocuments();

    crow::App<crow::CORSHandler> app;

    app.get_middleware<crow::CORSHandler>()
        .global()
        .origin("*")
        .methods("GET"_method, "POST"_method, "PUT"_method);

    // ───────────── LOGIN ─────────────
    CROW_ROUTE(app, "/login").methods("POST"_method)
    ([](const crow::request& req){
        auto body = crow::json::load(req.body);

        if (!body)
            return crow::response(400, "Invalid JSON");

        string email = body["email"].s();
        string password = body["password"].s();

        for(int i=0;i<user_count;i++){
            if(users[i].active &&
               users[i].email == email &&
               users[i].password == password){

                crow::json::wvalue res;
                res["name"] = users[i].name;
                res["role"] = users[i].role;

                return crow::response(res);
            }
        }
        return crow::response(401, "Invalid credentials");
    });

    // ───────────── SIGNUP ─────────────
CROW_ROUTE(app, "/signup").methods("POST"_method)
([](const crow::request& req){
    auto body = crow::json::load(req.body);

    if (!body)
        return crow::response(400, "Invalid JSON");

    string name     = body["name"].s();
    string email    = body["email"].s();
    string password = body["password"].s();

    // Check if email already exists
    for(int i = 0; i < user_count; i++){
        if(users[i].active && users[i].email == email){
            return crow::response(409, "Email already registered");
        }
    }

    // Check capacity
    if(user_count >= MAX_USERS)
        return crow::response(400, "User limit reached");

    // Find next free slot
    for(int i = 0; i < MAX_USERS; i++){
        if(!users[i].active){
            users[i].name     = name;
            users[i].email    = email;
            users[i].password = password;
            users[i].role     = "client";   // new signups are always clients
            users[i].active   = true;
            user_count++;

            crow::json::wvalue res;
            res["name"] = users[i].name;
            res["role"] = users[i].role;

            return crow::response(res);
        }
    }

    return crow::response(500, "Server error");
});

    // ───────────── GET DOCUMENTS ─────────────
    CROW_ROUTE(app, "/documents")
([](){
    crow::json::wvalue result;

    int index = 0;

    for (int i = 0; i < MAX_DOCS; i++) {
        if (docs[i].active) {

            result[index]["id"] = docs[i].id;
            result[index]["title"] = docs[i].title;
            result[index]["description"] = docs[i].description;
            result[index]["status"] = docs[i].status;
            result[index]["uploaded_by"] = docs[i].uploaded_by;
            result[index]["created_at"] = docs[i].created_at;

            index++;
        }
    }

    return result;
});

    // ───────────── UPLOAD DOCUMENT ─────────────
    CROW_ROUTE(app, "/upload").methods("POST"_method)
    ([](const crow::request& req){

        auto body = crow::json::load(req.body);

        if (!body)
            return crow::response(400, "Invalid JSON");

        if(doc_count >= MAX_DOCS)
            return crow::response(400, "Limit reached");

        for(int i=0;i<MAX_DOCS;i++){
            if(!docs[i].active){

                docs[i].id = doc_id_counter++;
                docs[i].title = body["title"].s();
                docs[i].description = body["description"].s();
                docs[i].filename = body["filename"].s();
                docs[i].uploaded_by = body["author"].s();
                docs[i].status = "pending";   // ✅ fixed
                docs[i].created_at = "2026-04-08"; // ✅ added
                docs[i].comment_count = 0;
                docs[i].active = true;

                for(int j=0;j<MAX_COMMENTS;j++){
                    docs[i].comments[j].used = false;
                }

                doc_count++;

                return crow::response("Uploaded");
            }
        }

        return crow::response(500, "Server error");
    });

    // ───────────── UPDATE STATUS ─────────────
    CROW_ROUTE(app, "/status").methods("POST"_method)
([](const crow::request& req){

    cout << "STATUS API HIT\n";
    cout << "BODY: " << req.body << endl;

    auto body = crow::json::load(req.body);

    if (!body){
        cout << "Invalid JSON\n";
        return crow::response(400, "Invalid JSON");
    }

    int id = body["id"].i();
    string status = body["status"].s();

    cout << "ID: " << id << " STATUS: " << status << endl;

    if(status != "approved" && status != "rejected" && status != "pending"){
        cout << "Invalid status\n";
        return crow::response(400, "Invalid status");
    }

    int idx = findDocById(id);

    if(idx == -1){
        cout << "Document not found\n";
        return crow::response(404, "Not found");
    }

    docs[idx].status = status;

    cout << "Status updated successfully\n";

    return crow::response("Status updated");
});

    // ───────────── ROOT ─────────────
    CROW_ROUTE(app, "/")
    ([](){
        return "C++ Backend Running ✅";
    });

    app.bindaddr("127.0.0.1").port(5000).multithreaded().run();
}