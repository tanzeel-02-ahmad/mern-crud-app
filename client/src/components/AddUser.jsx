import { useState, useEffect, useRef } from "react";
import {
  Box,
  FormControl,
  TextField,
  Button,
  Typography,
  Alert,
  styled,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import { addUser } from "../service/api";

const initialValue = {
  name: "",
  username: "",
  email: "",
  phone: "",
};

const Container = styled(Box)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  width: "50%",
  margin: "5% auto 0 auto",
  "& > div": {
    marginTop: "20px",
  },
  [theme.breakpoints.down("md")]: {
    width: "75%",
  },
  [theme.breakpoints.down("sm")]: {
    width: "92%",
    margin: "24px auto 0 auto",
  },
}));

const AddUser = () => {
  const [user, setUser] = useState(initialValue);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const isMountedRef = useRef(true);
  const { name, username, email, phone } = user;

  const navigate = useNavigate();

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const onValueChange = (e) => {
    setError("");
    setUser((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const cleaned = {
      name: name.trim(),
      username: username.trim(),
      email: email.trim(),
      phone: phone.trim(),
    };

    if (
      !cleaned.name ||
      !cleaned.username ||
      !cleaned.email ||
      !cleaned.phone
    ) {
      setError("All fields are required.");
      return;
    }

    setSubmitting(true);
    try {
      await addUser(cleaned);
      navigate("/all", {
        state: { toast: `${cleaned.name} added successfully.` },
      });
    } catch (err) {
      if (isMountedRef.current) {
        setError(err?.response?.data?.message || "Failed to add user.");
        setSubmitting(false);
      }
    }
  };

  return (
    <Container component="form" onSubmit={handleSubmit} noValidate>
      <Typography variant="h4">Add User</Typography>
      {error && (
        <Alert severity="error" sx={{ mt: 2 }}>
          {error}
        </Alert>
      )}
      <TextField
        variant="standard"
        label="Name"
        onChange={onValueChange}
        name="name"
        value={name}
        id="name-input"
        helperText="Required (up to 100 characters)"
        disabled={submitting}
      />
      <TextField
        variant="standard"
        label="Username"
        onChange={onValueChange}
        name="username"
        value={username}
        id="username-input"
        helperText="Required, unique (up to 40 characters)"
        disabled={submitting}
      />
      <TextField
        variant="standard"
        label="Email"
        type="email"
        onChange={onValueChange}
        name="email"
        value={email}
        id="email-input"
        helperText="Required, unique (e.g., name@example.com)"
        disabled={submitting}
      />
      <TextField
        variant="standard"
        label="Phone"
        onChange={onValueChange}
        name="phone"
        value={phone}
        id="phone-input"
        helperText="Required (7-20 digits, spaces/dashes/+/() allowed)"
        disabled={submitting}
      />
      <FormControl>
        <Button
          type="submit"
          variant="contained"
          color="primary"
          disabled={submitting}
        >
          {submitting ? "Adding..." : "Add User"}
        </Button>
      </FormControl>
    </Container>
  );
};

export default AddUser;