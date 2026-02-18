import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API = {
    users: "https://jsonplaceholder.typicode.com/users",
    product: (id) => `https://fakestoreapi.com/products/${id}`,
    books: (q) => `https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=6`,
    news: "https://hn.algolia.com/api/v1/search_by_date?tags=story&hitsPerPage=6",
    register: "https://jsonplaceholder.typicode.com/posts",
    comments: "https://jsonplaceholder.typicode.com/comments",
    posts: "https://jsonplaceholder.typicode.com/posts",
    updateProduct: (id) => `https://fakestoreapi.com/products/${id}`,
    subscribe: "https://jsonplaceholder.typicode.com/posts",
};

async function getJSON(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
}

async function sendJSON(url, method, body) {
    const r = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
}

function pad2(n) {
    return String(n).padStart(2, "0");
}
function ymd(d) {
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
function monthLabel(d) {
    return d.toLocaleString(undefined, { month: "long", year: "numeric" });
}
function startOfMonth(d) {
    return new Date(d.getFullYear(), d.getMonth(), 1);
}
function daysInMonth(d) {
    return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
}

export default function App() {
    const [msg, setMsg] = useState("");

    const [users, setUsers] = useState([]);

    const [pid, setPid] = useState("1");
    const [product, setProduct] = useState(null);

    const [q, setQ] = useState("harry potter");
    const [books, setBooks] = useState([]);

    const [news, setNews] = useState([]);

    const [cursor, setCursor] = useState(() => new Date());
    const [events, setEvents] = useState(() => [
        { id: 1, date: ymd(new Date()), title: "Event" },
        { id: 2, date: ymd(new Date(Date.now() + 86400000 * 2)), title: "Meeting" },
    ]);

    const [rName, setRName] = useState("");
    const [rEmail, setREmail] = useState("");

    const [cPostId, setCPostId] = useState("1");
    const [cText, setCText] = useState("");

    const [pTitle, setPTitle] = useState("");
    const [pBody, setPBody] = useState("");

    const [uId, setUId] = useState("1");
    const [uTitle, setUTitle] = useState("New title");
    const [uPrice, setUPrice] = useState("99.99");

    const [sEmail, setSEmail] = useState("");

    useEffect(() => {
        getJSON(API.users).then(setUsers).catch((e) => setMsg("Users: " + e.message));
        getJSON(API.news).then((d) => setNews(d?.hits || [])).catch((e) => setMsg("News: " + e.message));
    }, []);

    const loadProduct = () => {
        setMsg("");
        getJSON(API.product(pid))
            .then(setProduct)
            .then(() => setMsg("Product loaded"))
            .catch((e) => setMsg("Product: " + e.message));
    };

    const searchBooks = () => {
        setMsg("");
        getJSON(API.books(q))
            .then((d) => setBooks(d?.docs || []))
            .then(() => setMsg("Books loaded"))
            .catch((e) => setMsg("Books: " + e.message));
    };

    useEffect(() => {
        loadProduct();
    }, []);

    const grid = useMemo(() => {
        const first = startOfMonth(cursor);
        const offset = (first.getDay() + 6) % 7;
        const total = daysInMonth(cursor);
        const arr = [];
        for (let i = 0; i < offset; i++) arr.push(null);
        for (let d = 1; d <= total; d++) arr.push(new Date(cursor.getFullYear(), cursor.getMonth(), d));
        while (arr.length % 7 !== 0) arr.push(null);
        return arr;
    }, [cursor]);

    const eventsMap = useMemo(() => {
        const m = {};
        for (const ev of events) {
            if (!m[ev.date]) m[ev.date] = [];
            m[ev.date].push(ev.title);
        }
        return m;
    }, [events]);

    const addDemoEvent = () => {
        const date = ymd(new Date(cursor.getFullYear(), cursor.getMonth(), 1));
        setEvents((p) => [{ id: Date.now(), date, title: "New" }, ...p]);
        setMsg("Event added (demo)");
    };

    const register = async (e) => {
        e.preventDefault();
        setMsg("");
        try {
            await sendJSON(API.register, "POST", { name: rName, email: rEmail });
            setMsg("Registered (demo)");
            setRName("");
            setREmail("");
        } catch (e2) {
            setMsg("Register: " + e2.message);
        }
    };

    const addComment = async (e) => {
        e.preventDefault();
        setMsg("");
        try {
            await sendJSON(API.comments, "POST", { postId: Number(cPostId), body: cText });
            setMsg("Comment sent (demo)");
            setCText("");
        } catch (e2) {
            setMsg("Comment: " + e2.message);
        }
    };

    const createPost = async (e) => {
        e.preventDefault();
        setMsg("");
        try {
            await sendJSON(API.posts, "POST", { title: pTitle, body: pBody });
            setMsg("Post created (demo)");
            setPTitle("");
            setPBody("");
        } catch (e2) {
            setMsg("Post: " + e2.message);
        }
    };

    const updateProduct = async (e) => {
        e.preventDefault();
        setMsg("");
        try {
            await sendJSON(API.updateProduct(uId), "PUT", { title: uTitle, price: Number(uPrice) });
            setMsg("Product updated (demo)");
        } catch (e2) {
            setMsg("Update: " + e2.message);
        }
    };

    const subscribe = async (e) => {
        e.preventDefault();
        setMsg("");
        try {
            await sendJSON(API.subscribe, "POST", { email: sEmail });
            setMsg("Subscribed (demo)");
            setSEmail("");
        } catch (e2) {
            setMsg("Subscribe: " + e2.message);
        }
    };

    return (
        <div className="page">
            <div className="box">
                <div className="card">
                    <h2>1 GET users</h2>
                    <table>
                        <thead>
                        <tr><th>Name</th><th>Email</th></tr>
                        </thead>
                        <tbody>
                        {users.slice(0, 6).map((u) => (
                            <tr key={u.id}><td>{u.name}</td><td className="muted">{u.email}</td></tr>
                        ))}
                        </tbody>
                    </table>
                </div>

                <div className="card">
                    <h2>2 GET product</h2>
                    <div className="row">
                        <input value={pid} onChange={(e) => setPid(e.target.value)} placeholder="1..20" />
                        <button onClick={loadProduct}>Load</button>
                    </div>
                    {product && (
                        <div className="row top">
                            <img src={product.image} alt="" />
                            <div>
                                <div className="b">{product.title}</div>
                                <div className="muted">{product.category}</div>
                                <div className="b">£ {Number(product.price).toFixed(2)}</div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="card">
                    <h2>3 GET books</h2>
                    <div className="row">
                        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="keyword" />
                        <button onClick={searchBooks}>Search</button>
                    </div>
                    <ul>
                        {books.slice(0, 5).map((b) => (
                            <li key={b.key}>
                                <span className="b">{b.title}</span> <span className="muted">{b.first_publish_year || ""}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="card">
                    <h2>4 GET news</h2>
                    <ul>
                        {news.slice(0, 5).map((n) => (
                            <li key={n.objectID}>
                                <a href={n.url} target="_blank" rel="noreferrer">{n.title}</a>
                                <span className="muted"> {n.author}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="card">
                    <h2>5 GET events (calendar)</h2>
                    <div className="row">
                        <button onClick={() => setCursor((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))}>{"<"}</button>
                        <span className="b">{monthLabel(cursor)}</span>
                        <button onClick={() => setCursor((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))}>{">"}</button>
                        <button onClick={addDemoEvent}>Add</button>
                    </div>
                    <div className="cal">
                        {grid.map((d, i) => {
                            if (!d) return <div className="cell empty" key={i} />;
                            const key = ymd(d);
                            const has = eventsMap[key]?.length || 0;
                            return (
                                <div className="cell" key={key}>
                                    <div className="cellTop">
                                        <span className="b">{d.getDate()}</span>
                                        {has > 0 && <span className="dot">{has}</span>}
                                    </div>
                                    {has > 0 && <div className="muted">{eventsMap[key][0]}</div>}
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="card">
                    <h2>6 POST register</h2>
                    <form onSubmit={register} className="col">
                        <input value={rName} onChange={(e) => setRName(e.target.value)} placeholder="name" required />
                        <input value={rEmail} onChange={(e) => setREmail(e.target.value)} placeholder="email" required />
                        <button>Send</button>
                    </form>
                </div>

                <div className="card">
                    <h2>7 POST comment</h2>
                    <form onSubmit={addComment} className="col">
                        <input value={cPostId} onChange={(e) => setCPostId(e.target.value)} placeholder="postId" />
                        <textarea value={cText} onChange={(e) => setCText(e.target.value)} placeholder="comment" required />
                        <button>Send</button>
                    </form>
                </div>

                <div className="card">
                    <h2>8 POST blog post</h2>
                    <form onSubmit={createPost} className="col">
                        <input value={pTitle} onChange={(e) => setPTitle(e.target.value)} placeholder="title" required />
                        <textarea value={pBody} onChange={(e) => setPBody(e.target.value)} placeholder="body" required />
                        <button>Create</button>
                    </form>
                </div>

                <div className="card">
                    <h2>9 PUT update product</h2>
                    <form onSubmit={updateProduct} className="col">
                        <input value={uId} onChange={(e) => setUId(e.target.value)} placeholder="id" />
                        <input value={uTitle} onChange={(e) => setUTitle(e.target.value)} placeholder="new title" />
                        <input value={uPrice} onChange={(e) => setUPrice(e.target.value)} placeholder="new price" />
                        <button>Update</button>
                    </form>
                </div>

                <div className="card">
                    <h2>10 POST subscribe</h2>
                    <form onSubmit={subscribe} className="row">
                        <input value={sEmail} onChange={(e) => setSEmail(e.target.value)} placeholder="email" required />
                        <button>Subscribe</button>
                    </form>
                </div>
            </div>
        </div>
    );
}
