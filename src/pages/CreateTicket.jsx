import { useEffect, useRef, useState } from "react";
import API from "../services/api";
import { addNotification } from "../utils/notifications";

const ticketCategories = [
  "Technical",
  "Payment",
  "Network",
  "Login",
  "Files",
  "Account",
  "Password Reset",
  "Billing",
  "Refund",
  "Software Bug",
  "Hardware Issue",
  "Access Permission",
  "Service Request",
  "Complaint",
  "Other",
];

const formatDate = (date) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);

const formatTime = (date) =>
  new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);

const formatDateInput = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const createDateWithCurrentTime = (dateInput, timeSource = new Date()) => {
  const [year, month, day] = dateInput.split("-").map(Number);

  if (!year || !month || !day) return timeSource;

  return new Date(
    year,
    month - 1,
    day,
    timeSource.getHours(),
    timeSource.getMinutes(),
    timeSource.getSeconds(),
    timeSource.getMilliseconds()
  );
};

function CreateTicket() {

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Technical");
  const [createDate, setCreateDate] = useState(() => formatDateInput(new Date()));
  const [currentDateTime, setCurrentDateTime] = useState(() => new Date());
  const [isListening, setIsListening] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState("Click the mic to speak your issue.");
  const recognitionRef = useRef(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentDateTime(new Date());
    }, 30000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceStatus("Voice input is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript || "")
        .join(" ")
        .trim();

      if (transcript) {
        setDescription((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setVoiceStatus("Voice captured. You can edit it before submitting.");
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
      setVoiceStatus("Voice input failed. Please try again.");
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
    };
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Voice input is not supported in this browser.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      setVoiceStatus("Voice input stopped.");
      return;
    }

    try {
      recognitionRef.current.start();
      setIsListening(true);
      setVoiceStatus("Listening... Speak your issue clearly.");
    } catch (error) {
      setIsListening(false);
      setVoiceStatus("Microphone is already in use. Please try again.");
    }
  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    // localStorage se logged in user ka email lo
    const email = localStorage.getItem("email");

    // safety check
    if (!email) {
      alert("User not logged in. Please login again.");
      return;
    }

    // validation
    if (!title || !description) {
      alert("Please fill all fields");
      return;
    }

    try {

      // Backend expects email as RequestParam
     const now = new Date();
     const createdAt = createDateWithCurrentTime(createDate, now);
     const response = await API.post(
  `/tickets/create?email=${email}`,
  {
    title,
    description,
    category,
    createdAt: createdAt.toISOString(),
    createdDate: formatDate(createdAt),
    createdTime: formatTime(createdAt),
  }
);

console.log("SUCCESS:", response.data);
      addNotification("new ticket alert", `New ticket "${title}" was created successfully.`);
      alert("Ticket Created Successfully");

      // reset fields
      setTitle("");
      setDescription("");
      setCategory("Technical");
      setCreateDate(formatDateInput(new Date()));

    } catch (error) {

      console.log("ERROR:", error);
      console.log("RESPONSE:", error.response?.data);

      alert(
        error.response?.data?.message ||
        "Failed to Create Ticket"
      );
    }
  };

  return (

    <div
      style={{
        maxWidth: "700px",
        margin: "40px auto",
        backgroundColor: "white",
        padding: "30px",
        borderRadius: "12px",
        boxShadow: "0px 2px 12px rgba(0,0,0,0.1)"
      }}
    >

      <h2
        style={{
          marginBottom: "20px",
          color: "#2563eb"
        }}
      >
        Create Support Ticket
      </h2>

      <form onSubmit={handleSubmit}>

        {/* TITLE */}
        <div style={{ marginBottom: "20px" }}>

          <label
            style={{
              display: "block",
              marginBottom: "8px",
              fontWeight: "bold"
            }}
          >
            Ticket Title
          </label>

          <input
            type="text"
            placeholder="Enter Ticket Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            style={{
              width: "100%",
              padding: "12px",
              borderRadius: "6px",
              border: "1px solid #ccc",
              fontSize: "15px"
            }}
          />
        </div>

        {/* CATEGORY */}
        <div style={{ marginBottom: "20px" }}>
          <label
            style={{
              display: "block",
              marginBottom: "8px",
              fontWeight: "bold"
            }}
          >
            Category
          </label>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={{
              width: "100%",
              padding: "12px",
              borderRadius: "6px",
              border: "1px solid #ccc",
              fontSize: "15px",
              backgroundColor: "white"
            }}
          >
            {ticketCategories.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </div>

        {/* DESCRIPTION */}
        <div style={{ marginBottom: "20px" }}>

          <label
            style={{
              display: "block",
              marginBottom: "8px",
              fontWeight: "bold"
            }}
          >
            Description
          </label>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", marginBottom: "8px", flexWrap: "wrap" }}>
            <label
              style={{
                display: "block",
                marginBottom: 0,
                fontWeight: "bold"
              }}
            >
              Description
            </label>

            <button
              type="button"
              onClick={toggleListening}
              style={{
                border: isListening ? "1px solid #dc2626" : "1px solid #2563eb",
                backgroundColor: isListening ? "#fee2e2" : "#eff6ff",
                color: isListening ? "#b91c1c" : "#2563eb",
                borderRadius: "999px",
                padding: "10px 14px",
                cursor: "pointer",
                fontWeight: "800",
                fontSize: "14px",
                boxShadow: "0 2px 8px rgba(37, 99, 235, 0.15)"
              }}
            >
              {isListening ? "Stop Mic" : "Voice Support"}
            </button>
          </div>

          <textarea
            placeholder="Describe your issue..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows="6"
            required
            style={{
              width: "100%",
              padding: "12px",
              borderRadius: "6px",
              border: "1px solid #ccc",
              fontSize: "15px",
              resize: "none"
            }}
          />

          <p style={{ marginTop: "8px", color: "#4b5563", fontSize: "13px" }}>
            {voiceStatus}
          </p>

        </div>

        {/* AUTOMATIC DATE AND TIME */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "16px",
            marginBottom: "20px"
          }}
        >
          <div>
            <label
              style={{
                display: "block",
                marginBottom: "8px",
                fontWeight: "bold"
              }}
            >
              Create Date
            </label>
            <input
              type="date"
              value={createDate}
              onChange={(e) => setCreateDate(e.target.value)}
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: "6px",
                border: "1px solid #ccc",
                backgroundColor: "white",
                fontSize: "15px",
                fontWeight: "bold",
                color: "#374151"
              }}
            />
          </div>

          <div>
            <label
              style={{
                display: "block",
                marginBottom: "8px",
                fontWeight: "bold"
              }}
            >
              Create Time
            </label>
            <input
              type="text"
              value={formatTime(currentDateTime)}
              readOnly
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: "6px",
                border: "1px solid #ccc",
                backgroundColor: "#f3f4f6",
                fontSize: "15px",
                fontWeight: "bold",
                color: "#374151"
              }}
            />
          </div>
        </div>

        {/* BUTTON */}
        <button
          type="submit"
          style={{
            backgroundColor: "#2563eb",
            color: "white",
            border: "none",
            padding: "12px 22px",
            borderRadius: "6px",
            cursor: "pointer",
            fontWeight: "bold",
            fontSize: "15px"
          }}
        >
          Create Ticket
        </button>

      </form>

    </div>
  );
}

export default CreateTicket;
