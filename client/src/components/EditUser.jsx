import { useState, useEffect, useRef } from "react";
import {
  Box,
  FormControl,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  styled,
} from "@mui/material";
import { Link, useNavigate, useParams } from "react-router-dom";
import { getUserById, editUser } from "../service/api";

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

const EditUser = () => {
  const [user, setUser] = useState(initialValue);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const isMountedRef = useRef(true);
  const { name, username, email, phone } = user;
  const { id } = useParams();

  const navigate = useNavigate();

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    let isActive = true;

    const loadUserDetails = async () => {
      setLoading(true);
      setLoadFailed(false);
      try {
        const response = await getUserById(id);
        if (isActive && response?.data) {
          setUser({
            name: response.data.name || "",
            username: response.data.username || "",
            email: response.data.email || "",
            phone: response.data.phone || "",
          });
          setError("");
        }
      } catch (err) {
        if (isActive) {
          setLoadFailed(true);
          setError(err?.response?.data?.message || "Failed to load user.");
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadUserDetails();
    return () => {
      isActive = false;
    };
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || loadFailed) return;

    const cleaned = {
      name: (name || "").trim(),
      username: (username || "").trim(),
      email: (email || "").trim(),
      phone: (phone || "").trim(),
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
      await editUser(id, cleaned);
      navigate("/all", {
        state: { toast: `${cleaned.name} updated successfully.` },
      });
    } catch (err) {
      if (isMountedRef.current) {
        setError(err?.response?.data?.message || "Failed to update user.");
        setSubmitting(false);
      }
    }
  };

  const onValueChange = (e) => {
    setError("");
    setUser((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 1.5,
          mt: 8,
        }}
      >
        <CircularProgress size={24} />
        <Typography variant="body1">Loading user details...</Typography>
      </Box>
    );
  }

  if (loadFailed) {
    return (
      <Container>
        <Typography variant="h4">Edit Information</Typography>
        <Alert severity="error" sx={{ mt: 2 }}>
          {error || "Failed to load user."}
        </Alert>
        <Box sx={{ mt: 2 }}>
          <Button variant="contained" component={Link} to="/all">
            Back to All Users
          </Button>
        </Box>
      </Container>
    );
  }

  return (
    <Container component="form" onSubmit={handleSubmit} noValidate>
      <Typography variant="h4">Edit Information</Typography>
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
        value={name || ""}
        id="name-input"
        helperText="Required (up to 100 characters)"
        disabled={submitting}
      />
      <TextField
        variant="standard"
        label="Username"
        onChange={onValueChange}
        name="username"
        value={username || ""}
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
        value={email || ""}
        id="email-input"
        helperText="Required, unique (e.g., name@example.com)"
        disabled={submitting}
      />
      <TextField
        variant="standard"
        label="Phone"
        onChange={onValueChange}
        name="phone"
        value={phone || ""}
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
          {submitting ? "Saving..." : "Edit User"}
        </Button>
      </FormControl>
    </Container>
  );
};

export default EditUser;
