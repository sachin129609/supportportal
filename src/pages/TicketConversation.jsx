import { useEffect, useState } from "react";
import API from "../services/api";

function TicketConversation({ ticketId }) {

  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");

  const sender =
    localStorage.getItem("email") || "Admin";

  const formatTimestamp = (value) => {
    if (!value) return null;

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;

    return `${date.toLocaleDateString()} • ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  };

  // =========================
  // LOAD CONVERSATIONS
  // =========================

  useEffect(() => {

    if (ticketId) {

      fetchMessages();
    }

  }, [ticketId]);

  // =========================
  // FETCH MESSAGES
  // =========================

  const fetchMessages = async () => {

    try {

      const response = await API.get(
        `/conversations/${ticketId}`
      );

      setMessages(response.data);

    } catch (error) {

      console.log(error);
    }
  };

  // =========================
  // SEND MESSAGE
  // =========================

  const sendMessage = async () => {

    if (!message.trim()) return;

    try {

      await API.post(
        "/conversations/send",
        {
          ticketId,
          sender,
          message
        }
      );

      setMessage("");

      fetchMessages();

    } catch (error) {

      console.log(error);
    }
  };

  return (

    <div
      style={{
        background: "#0f172a",
        borderRadius: "20px",
        padding: "24px",
        marginTop: "20px",
        boxShadow: "0 20px 60px rgba(15, 23, 42, 0.35)"
      }}
    >

      {/* HEADER */}

      <h2
        style={{
          marginBottom: "20px",
          color: "#2563eb"
        }}
      >
        Ticket Conversation
      </h2>

      {/* CHAT BOX */}

      <div
        style={{
          height: "350px",
          overflowY: "auto",
          background: "#0f172a",
          padding: "18px",
          borderRadius: "18px",
          marginBottom: "20px",
          border: "1px solid rgba(148,163,184,0.15)"
        }}
      >

        {
          messages.length === 0 ? (

            <p>No Messages Yet</p>

          ) : (

            messages.map((msg) => (

              <div
                key={msg.id}
                style={{
                  display: "flex",
                  justifyContent:
                    msg.sender === sender
                      ? "flex-end"
                      : "flex-start",
                  marginBottom: "15px"
                }}
              >

                <div
                  style={{
                    maxWidth: "70%",
                    background:
                      msg.sender === sender
                        ? "#2563eb"
                        : "#1e293b",
                    color:
                      msg.sender === sender
                        ? "white"
                        : "#e2e8f0",
                    padding: "14px",
                    borderRadius: "18px",
                    boxShadow:
                      "0 10px 30px rgba(15, 23, 42, 0.2)"
                  }}
                >

                  <div
                    style={{
                      fontWeight: "bold",
                      marginBottom: "6px",
                      fontSize: "14px"
                    }}
                  >
                    {msg.sender}
                  </div>

                  <div style={{ marginBottom: "10px" }}>
                    {msg.message}
                  </div>

                  {msg.createdAt || (msg.date && msg.time) ? (
                    <div
                      style={{
                        fontSize: "12px",
                        color: "#94a3b8",
                        marginTop: "4px"
                      }}
                    >
                      {formatTimestamp(msg.createdAt || `${msg.date} ${msg.time}`)}
                    </div>
                  ) : null}

                </div>

              </div>
            ))
          )
        }

      </div>

      {/* INPUT */}

      <div
        style={{
          display: "flex",
          gap: "10px"
        }}
      >

        <input
          type="text"
          placeholder="Type your message..."
          value={message}
          onChange={(e) =>
            setMessage(e.target.value)
          }
          style={{
            flex: 1,
            padding: "12px",
            borderRadius: "8px",
            border: "1px solid #cbd5e1"
          }}
        />

        <button
          onClick={sendMessage}
          style={{
            background: "#2563eb",
            color: "white",
            border: "none",
            padding: "12px 20px",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "bold"
          }}
        >
          Send
        </button>

      </div>

    </div>
  );
}

export default TicketConversation;