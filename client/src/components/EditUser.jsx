import { useState, useEffect } from "react";
import {
  FormGroup,
  FormControl,
  InputLabel,
  Input,
  Button,
  Typography,
  styled,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { getUserById, editUser } from "../service/api";

const initialValue = {
  name: "",
  username: "",
  email: "",
  phone: "",
};

const Container = styled(FormGroup)(({ theme }) => ({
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
  const [error, setError] = useState("");
  const { name, username, email, phone } = user;
  const { id } = useParams();

  const navigate = useNavigate();

  useEffect(() => {
    const loadUserDetails = async () => {
      try {
        const response = await getUserById(id);
        if (response?.data) {
          setUser(response.data);
        }
      } catch (err) {
        setError(err?.response?.data?.message || "Failed to load user.");
      }
    };

    loadUserDetails();
  }, [id]);

  const editUserDetails = async () => {
    if (!name.trim() || !username.trim() || !email.trim() || !phone.trim()) {
      setError("All fields are required.");
      return;
    }

    try {
      await editUser(id, user);
      navigate("/all");
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to update user.");
    }
  };

  const onValueChange = (e) => {
    setError("");
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  return (
    <Container>
      <Typography variant="h4">Edit Information</Typography>
      {error && (
        <Typography color="error" variant="body2" sx={{ mt: 1 }}>
          {error}
        </Typography>
      )}
      <FormControl>
        <InputLabel htmlFor="name-input">Name</InputLabel>
        <Input
          onChange={onValueChange}
          name="name"
          value={name || ""}
          id="name-input"
        />
      </FormControl>
      <FormControl>
        <InputLabel htmlFor="username-input">Username</InputLabel>
        <Input
          onChange={onValueChange}
          name="username"
          value={username || ""}
          id="username-input"
        />
      </FormControl>
      <FormControl>
        <InputLabel htmlFor="email-input">Email</InputLabel>
        <Input
          onChange={onValueChange}
          name="email"
          value={email || ""}
          id="email-input"
        />
      </FormControl>
      <FormControl>
        <InputLabel htmlFor="phone-input">Phone</InputLabel>
        <Input
          onChange={onValueChange}
          name="phone"
          value={phone || ""}
          id="phone-input"
        />
      </FormControl>
      <FormControl>
        <Button variant="contained" color="primary" onClick={editUserDetails}>
          Edit User
        </Button>
      </FormControl>
    </Container>
  );
};

export default EditUser;
