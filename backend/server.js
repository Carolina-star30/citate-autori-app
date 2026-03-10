const express = require("express");
const cors = require("cors");
const path = require("path");
const { json } = require("stream/consumers");
const { error } = require("console");
const Joi = require("joi");

const app = express();
app.use(cors());
app.use(express.json());

//deserveste imaginile static
app.use("/images", express.static(path.join(__dirname, "images")));

const JSON_SERVER_URL = "http://localhost:3000/quotes";

 const validateId = (req, res, next) => {
            if (isNaN(req.params.id)) {
                return res.status(400).json({error: "Invalid ID format"});
            }
            next();
        };
        //schema JOI pentru validarea citatelor
        const quoteSchema = Joi.object({
            author: Joi.string().min(2).required(),
            quote: Joi.string().min(5).required(),
        });

// Extragem citatele fettch-frunizeaza un obiect cu o serie de date
app.get("/api/quotes", async (req, res) => {
    try {
        const response = await fetch(JSON_SERVER_URL);
        const data = await response.json();
        res.json(data);
    } catch (error) {
        console.error("Eroare la preluarea citatelor:", error);
        res.status(500).json({error: "Nu s-a putut prelua citatele"});
    }
});

//Adaugam un nou citat
app.post("/api/quotes", async (req, res) => {
    const { error} = quoteSchema.validate(req.body);
        if (error) {
            return res.status(400).json({error: error.details[0].message});
        }

    try {
        const response = await fetch(JSON_SERVER_URL);
        const quotes = await response.json();

        //generam un id numeric
        const newId = quotes.length > 0 ? Math.max(...quotes.map(q => Number(q.id))) + 1 : 1;

        const newQuote = {id: newId.toString(), ...req.body};

        //trimite la json-server
        const postResponse = await fetch(JSON_SERVER_URL, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(newQuote),
        });

        const data = await postResponse.json();
        res.status(postResponse.status).json(data);
    }catch (error) {
        console.error("Error adding quote:", error);
        res.status(500).json({error: "Failed to add quote"});
    }
});

//actualizam un citat
app.put("/api/quotes/:id", async (req, res) => {
    const { error } = quoteSchema.validate(req.body);
    if (error) {
        return res.status(400).json({error: error.details[0].message});
    }
    try {
        const quoteId = req.params.id;

        //construim obiectul actualizat, asigurandu-ne ca id este prima cheie
        const updateQuote = {id: quoteId, ...req.body};

        const response = await fetch(`${JSON_SERVER_URL}/${quoteId}`, {
            method: "PUT",
            headers: {"Content-Tyope": "application/json"},
            body: JSON.stringify(updateQuote),
        });

        if (!response.ok) {
            return res.status(404).json({error: "Quote not found"});
        }

        const data = await response.json();

        //cream un nou obiect cu id ca pprima cheie
        const reorderedData = {id: data.id, author: data.author, quote: data.quote};

            res.status(response.status).json(reorderedData);

    } catch (error) {
        console.error ("Error updating quote:", error);
        res.status(500).json({error: "Failed to update quote"});
    }
});

//stergem un citat
app.delete("/api/quotes/:id", async (req, res) => {
    try {
        const quoteId = req.params.id;
        const response = await fetch (`${JSON_SERVER_URL}/${quoteId}`);
        
        {req.params.id}`, {
            method: "DELETE",
        });
        const validateId = (req, res, next) => {
            if (isNaN(req.params.id)) {
                return res.status(400).json({error: "Invalid ID format"});
            }
            next();
        };

        if (response.ok) {
            res.status(200).json({message: "Quote deleted"});
        } else {
            res.status(response.status).json({error: "Failed to delete quote"});
        }
    }catch (error) {
        console.error("Error deleting quote: ", error);
        res.status(500).json({ error: "Faiiled to delete quote"});
    }
});

// //ruta de test
// app.get("/", (req, res) => {
//     res.json( {
//         message: "Printing Quotes API is running...",
//         endpoints: {
//             quotes: "/api/quotes",
//             health: "/api/health"
//         }
//     });
// });

// DATE INIȚIALE stocate in memorie/ intr-o baza de date
// let quotes = [
//     {
//         id: 1, author: "Socrates", quote: "The only true wisdom is in knowing you know nothing."
//     },
//     {
//         id: 2, author: "Albert Einstein", quote: "Life is like riding a bicycle. To keep your balance you must keep moving."
//     }
// ];

// GET/api/quotes - returneaza lista completa a citatelor. statusul 200 este implicit,dar il adaugam ca bune practici
// app.get("/api/quotes", (req, res) => {
//     res.status(200).json(quotes);
// });

//POST /api/quotes - adauga un citat nou trimis in corpu cererii (req.body). clientul trebuie sa trimita: {"author": "..", "quote": "..."}. raspundem cu statusul 201 created si obiectul nou creat
// app.post("/api/quotes", (req, res) => {
//     const {author, quote } = req.body;
//     const newQuote = {
//         id: quotes.length + 1, //generam id unic
//         author,
//         quote
//     };
//     quotes.push(newQuote);
//     res.status(201).json(newQuote);
// });
// req - request cerere res-response raspuns
//PUT /api/quotes/:id - actualizeaza citatul cu ID-ul specific in URL . `:id` este un parametru dinamic, accesibil pri req.params.id.
// app.put("/api/quotes/:id", (req, res) => {
//     const id = parseInt(req.params.id);
//     const { author, quote } = req.body;

//     const index = quotes.findIndex(q => q.id === id);

//     if (index === -1) {
//         // 404 not found = citatul cu id respectiv nu exista
//         return res.status(404),json({message: "Citatul nu a fost gasit."});
//     } 
//      //actualizam intrarea pastrand id-ul neschimbat
//      quotes[index] = { id, author, quote};
//      res.status(200).json(quotes[index]);
// });

//DELETE author: "Socrates", quote: "The only true wisdom is in knowing you know nothing."
// app.delete("/api/quotes/:id", (req, res ) => {
//     const id = parseInt(req.params.id);
//     const index = quotes.findIndex(q => q.id ===id);

//     if (index === -1) {
//         return res.status(404).json({message: "Citatul nu a fost gasit"});
//     }

//     quotes.splice(index, 1);
//     res.status(200).json({message: "Citatul a fost sters cu succes."});
// });
//pornim serverul pe port 5000
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Serving static images from: ${path.join(__dirname, "images")}`);
});

