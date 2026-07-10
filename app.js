const session = require("express-session");
const bcrypt = require("bcrypt");
const fs = require("fs");
const path = require("path");
const express = require("express");
const bodyParser = require("body-parser");
const multer = require("multer");
const db = require("./db");
const { s3, bucketName } = require("./s3");
const {
    PutObjectCommand,
    GetObjectCommand,
    DeleteObjectCommand
} = require("@aws-sdk/client-s3");

const app = express();

/* Multer Configuration */

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads/");
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const upload = multer({

storage: storage,

limits: {
    fileSize: 20 * 1024 * 1024
},

fileFilter: function (req, file, cb) {

    const allowedTypes = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.ms-powerpoint",
        "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        "image/jpeg",
        "image/jpg",
        "image/png"
    ];

    if (allowedTypes.includes(file.mimetype)) {

        cb(null, true);

    } else {

        cb(new Error("Only PDF, DOC, DOCX, PPT, PPTX, JPG and PNG files are allowed."));

    }

}


});


/* Middleware */

/* Middleware */

app.set("view engine", "ejs");

app.use(express.static("public"));

app.use(bodyParser.urlencoded({ extended: true }));

app.use(session({
    secret: "securevaultsecret",
    resave: false,
    saveUninitialized: false
}));
/* Home Page */

app.get("/", (req, res) => {
    res.render("index");
});

/* Login Page */

app.get("/login", (req, res) => {
    res.render("login");
});

/* Register Page */

app.get("/register", (req, res) => {
    res.render("register");
});

/* Register User */

app.post("/register", async (req, res) => {

    const { name, email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const sql =
        "INSERT INTO users(name,email,password) VALUES(?,?,?)";

    db.query(
        sql,
        [name, email, hashedPassword],
        (err, result) => {

            if (err) {
                console.log(err);
                return res.send("Registration Failed");
            }

            res.send("Registration Successful");

        }
    );

});

/* Login User */

app.post("/login", (req, res) => {

    const { email, password } = req.body;

    const sql =
        "SELECT * FROM users WHERE email=?";

    db.query(sql, [email], async (err, result) => {

        if (err) {
            console.log(err);
            return res.send("Login Error");
        }

        if (result.length === 0) {
            return res.send("Invalid Email or Password");
        }

        const match = await bcrypt.compare(
            password,
            result[0].password
        );

       if (match) {

    req.session.userId = result[0].id;

    res.redirect("/dashboard");

} else {
            res.send("Invalid Email or Password");
        }

    });

});

/* Dashboard */

/* Dashboard */

/* Dashboard */

app.get("/dashboard", (req, res) => {

    if (!req.session.userId) {
        return res.redirect("/login");
    }

    db.query(
        "SELECT * FROM documents WHERE user_id=? ORDER BY id DESC",
        [req.session.userId],
        (err, results) => {

            if (err) {
                console.log(err);
                return res.send("Database Error");
            }

            const success = req.session.success;
const error = req.session.error;

req.session.success = null;
req.session.error = null;

res.render("dashboard", {
    documents: results,
    success,
    error
});

        }
    );

});


/* Upload File */

/* Upload File */

app.post("/upload", (req, res) => {

upload.single("document")(req, res, async function (err) {

    if (err instanceof multer.MulterError) {

        if (err.code === "LIMIT_FILE_SIZE") {

            req.session.error = "File size should not exceed 20 MB.";
            return res.redirect("/dashboard");

        }

    }

    if (err) {

        req.session.error = err.message;
        return res.redirect("/dashboard");

    }

    if (!req.session.userId) {
        return res.redirect("/login");
    }

    try {

        const fileContent = fs.readFileSync(req.file.path);

        await s3.send(new PutObjectCommand({
            Bucket: bucketName,
            Key: req.file.filename,
            Body: fileContent,
            ContentType: req.file.mimetype
        }));

        db.query(
            "INSERT INTO documents(user_id, filename) VALUES(?, ?)",
            [req.session.userId, req.file.filename],
            (err) => {

                if (err) {

                    console.log(err);

                    req.session.error = "Database Error";
                    return res.redirect("/dashboard");

                }

                fs.unlinkSync(req.file.path);

                req.session.success = "File uploaded successfully.";

                res.redirect("/dashboard");

            }
        );

    } catch (error) {

        console.log(error);

        req.session.error = "S3 Upload Failed";

        res.redirect("/dashboard");

    }

});


});


/* Download File */

/* Download File */

app.get("/download/:filename", async (req, res) => {
if (!req.session.userId) {
    return res.redirect("/login");
}

db.query(
    "SELECT * FROM documents WHERE filename=? AND user_id=?",
    [req.params.filename, req.session.userId],
    async (err, result) => {

        if (err) {
            console.log(err);
            return res.send("Database Error");
        }

        if (result.length === 0) {
            return res.send("Access Denied");
        }

        try {

            const command = new GetObjectCommand({
                Bucket: bucketName,
                Key: req.params.filename
            });

            const data = await s3.send(command);

            res.setHeader(
                "Content-Disposition",
                `attachment; filename="${req.params.filename.split("-").slice(1).join("-")}"`
            );

            res.setHeader(
                "Content-Type",
                data.ContentType
            );

            data.Body.pipe(res);

        } catch (error) {

            console.log(error);

            res.send("Download Failed");

        }

    }

);


});



/* Delete File */

/* Delete File */

app.get("/delete/:id", async (req, res) => {

try {

    db.query(
    "SELECT * FROM documents WHERE id=? AND user_id=?",
    [req.params.id, req.session.userId],
        async (err, result) => {

            if (err) {
                console.log(err);
                return res.send("Database Error");
            }

            if (result.length === 0) {
                return res.send("File Not Found");
            }

            await s3.send(new DeleteObjectCommand({
                Bucket: bucketName,
                Key: result[0].filename
            }));

            db.query(
                "DELETE FROM documents WHERE id=?",
                [req.params.id],
                (err) => {

                    if (err) {
                        console.log(err);
                        return res.send("Delete Error");
                    }

                    res.redirect("/dashboard");

                }
            );

        }
    );

} catch (error) {

    console.log(error);

    res.send("S3 Delete Failed");

}

});

/* Start Server */
app.get("/logout", (req, res) => {

    req.session.destroy(() => {
        res.redirect("/login");
    });

});
app.use((err, req, res, next) => {

if (err instanceof multer.MulterError) {

    if (err.code === "LIMIT_FILE_SIZE") {
        return res.send("File size should not exceed 20 MB.");
    }

}

if (err) {
    return res.send(err.message);
}

next();


});

app.listen(3000, () => {
    console.log("Server running on port 3000");
});