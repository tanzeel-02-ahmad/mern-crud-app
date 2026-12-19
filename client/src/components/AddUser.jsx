import { useState } from "react";
import {
  FormGroup,
  FormControl,
  InputLabel,
  Input,
  Button,
  Typography,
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

const AddUser = () => {
  const [user, setUser] = useState(initialValue);
  const [error, setError] = useState("");
  const { name, username, email, phone } = user;

  const navigate = useNavigate();

  const onValueChange = (e) => {
    setError("");
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const addUserDetails = async () => {
    if (!name.trim() || !username.trim() || !email.trim() || !phone.trim()) {
      setError("All fields are required.");
      return;
    }

    try {
      await addUser(user);
      navigate("/all");
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to add user.");
    }
  };

  return (
    <Container>
      <Typography variant="h4">Add User</Typography>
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
          value={name}
          id="name-input"
        />
      </FormControl>
      <FormControl>
        <InputLabel htmlFor="username-input">Username</InputLabel>
        <Input
          onChange={onValueChange}
          name="username"
          value={username}
          id="username-input"
        />
      </FormControl>
      <FormControl>
        <InputLabel htmlFor="email-input">Email</InputLabel>
        <Input
          onChange={onValueChange}
          name="email"
          value={email}
          id="email-input"
        />
      </FormControl>
      <FormControl>
        <InputLabel htmlFor="phone-input">Phone</InputLabel>
        <Input
          onChange={onValueChange}
          name="phone"
          value={phone}
          id="phone-input"
        />
      </FormControl>
      <FormControl>
        <Button variant="contained" color="primary" onClick={addUserDetails}>
          Add User
        </Button>
      </FormControl>
    </Container>
  );
};

export default AddUser;
