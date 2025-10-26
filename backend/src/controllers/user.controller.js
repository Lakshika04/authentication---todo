import User from "../models/User.js";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken'
const signup=async(req,res)=>{
    try {
        const{name,email,password}=req.body;
        console.log("info received",name,email,password);
        const existingUser= await User.findOne({email});
        if (existingUser){
            return res.status(200).json({message:"the user exist"})
        }

        const salt = await bcrypt.genSalt(12);
        const hashedPassword = await bcrypt.hash(password,salt);

        const newuser= new User({name,email,password:hashedPassword});
        await newuser.save();
        res.status(201).json({message:"new user created successfully"})

    } catch (error) {
        console.error("error occur",error)
        res.status(201).json({message:"server issueeeeeeeeeeee"})
    }
}



const login= async(req,res)=>{
    try {
        const{email,password}=req.body;
        const user=await User.findOne({email});
        if(!user){
            return res.status(201).json({message:"user not found"});
        }

        const isPasswordVaild= await bcrypt.compare(password,user.password);
        if(!isPasswordVaild){
            return res.status(500).json({message:"invalid password"})
        }

        const token = jwt.sign({id:user._id,email:user.email},"august",{expiresIn:"1hr"})

        res.status(201).json({message:"login successfully",user,token})
 

    } catch (error) {
        console.error("error occured in login",error)
        res.status(500).json({message:"internal server isueeee"})
    }
}

export {signup,login}