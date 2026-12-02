
import { useEffect, useState } from "react";

function ApiTest() {
    const [message, setMessage] = useState("Loading...");

    useEffect(() => {
        fetch("http://localhost:5000/api/health")
            .then(response => response.json())
            .then(data => setMessage(data.message))
            .catch(() => setMessage("Backend connection failed"));
    }, []);

    return <h2>{message}</h2>;
}

export default ApiTest;
