import { styled } from "@mui/material";
import notfound from "../Assets/Images/NotFound.jpg";

const NotFoundImg = styled("img")(({ theme }) => ({
  display: "block",
  width: "30%",
  height: "auto",
  margin: "60px auto",
  [theme.breakpoints.down("md")]: {
    width: "55%",
    margin: "48px auto",
  },
  [theme.breakpoints.down("sm")]: {
    width: "85%",
    margin: "36px auto",
  },
}));

const NotFound = () => {
  return <NotFoundImg src={notfound} alt="Page Not Found" />;
};

export default NotFound;
