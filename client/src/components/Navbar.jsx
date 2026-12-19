import { AppBar, Toolbar, styled } from "@mui/material";
import { NavLink } from "react-router-dom";

const Header = styled(AppBar)`
  background: #111111;
`;

const Tabs = styled(NavLink)(({ theme }) => ({
  color: "#ffffff",
  marginRight: "20px",
  textDecoration: "none",
  fontSize: "20px",
  whiteSpace: "nowrap",
  [theme.breakpoints.down("sm")]: {
    fontSize: "15px",
    marginRight: "14px",
  },
}));

const NavBar = () => {
  return (
    <Header position="static">
      <Toolbar sx={{ overflowX: "auto" }}>
        <Tabs to="/">CRUD</Tabs>
        <Tabs to="/all">All Users</Tabs>
        <Tabs to="/add">Add User</Tabs>
      </Toolbar>
    </Header>
  );
};

export default NavBar;
