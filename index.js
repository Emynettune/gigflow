const morgan = require("morgan");
const express = require ("express");
const dotenv = require("dotenv");
const mongoose = require ("mongoose");
dotenv.config();

const app = express()

app.use(express.json())
app.use(morgan('dev'))

const port = process.env.PORT;
const dburl = process.env.MONGODB_URL;

const connectDB = async () => {
    try{
        await mongoose.connect(dburl);
        console.log("connected to mongoDB");
    }catch (error) {
        console.error("error connecting to mongoDB:",error);
        process.exit(1);
    }
}



const serviceProviderSchema = new mongoose.Schema({
    fullname: String,
    email: String,
    phoneNumber: String,
    skillCategory: String,
    gender: String,
    address: String,
    isVerified: Boolean,
})

const ServiceProvider = mongoose.model("ServiceProvider", serviceProviderSchema);

app.post("/add-serviceprovider", async (req, res)=>
{
    const {fullname, email, phoneNumber, skillCategory, gender, address, isVerified} = req.body;
    try {
        if (!fullname || !email || !phoneNumber || !skillCategory || !gender || !address){
            return
            res.status(400).json({ message: "all fields ar required" });
        }
        const newServiceProvider = new ServiceProvider({
            fullname,
            email,
            phoneNumber,
            skillCategory,
            gender,
            address,
            isVerified
        });
        await newServiceProvider.Save();
        return res.status(201).json({ message: "worker added succesfully", serviceProvider: newServiceProvider});

    }catch(error){
        console.error("error adding worker:", error);
        return res.status(500).json({
            message: "internal server error" });
    }
});

app.post("/register", async (req, res) => {     
    try {
        const { email, ...rest } = req.body;

        
        const existingProvider = await serviceProvider.findOne({ email });

        if (existingProvider) {
            return res.status(409).json({
                message: "Profile already exists with this email."
            });
        }

        
        const newProvider = new serviceProvider({ email, ...rest });
        await newProvider.save();

        res.status(201).json({
            message: "Provider registered successfully",
            provider: newProvider
        });
    } catch (error) {
        console.error("Registration error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});

app.get("/serviceProviders", async (req, res) =>{
    try {
        const serviceProviders = await serviceProvider.find();
        return
        res.status(200).json({serviceProviders});
    }catch(error){
        console.error("Error fetching workers:", error);
        return res.status(500).json({message: "internal server error"});
    }
});

app.get("/serviceProviders/:id", async (req, res)=> {
    const {id} = req.params;
    try{
        const serviceProvider = await serviceProvider.findbyId(id);
        if (!serviceProvider) {
            return
            res.status(404).json({ message: "worker not found" });
        }
          return res.status(200).json({serviceProvider});
        }catch (error) {
            console.error("error fetching service provider:", error );
            return res.status(500).json({ message: "internal server error"});
        }


    
});

app.get("/serviceProviders", async (req, res) => {
    try {
        const { skill } = req.query;

        let query = {};

        
        if (skill) {
            query.skills = skill;  
        }

        const providers = await serviceProvider.find(query);

        res.status(200).json({ serviceProviders: providers });
    } catch (error) {
        console.error("Error fetching providers:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});


app.get("/find-serviceProviders-by-name", async (req, res) => {
    try {
        const { name } = req.query;  

        if (!name) {
            return res.status(400).json({ message: "Name query parameter is required" });
        }

        const serviceProviders = await serviceProvider.find({
            fullname: { 
                $regex: name, 
                $options: "i"   
            }
        });

        res.status(200).json({ serviceProviders });
    } catch (error) {
        console.error("Error fetching service providers:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});

app.put("/update-serviceProviders/;id", async (req, res) =>{
    const {id} = req.params;
    const {fullname, email, phoneNumber, skillCategory, gender, address, isVerified} = req.body;
    try{
        const updatedServiceProvider = await ServiceProvider.findByIdAndUpdate(id,
            {fullname, email, phoneNumber, skillCategory, gender, address, isVerified},
            {new: true }
        );
        return res.status(200).json({message: "worker updated sucessfuly"});
    }catch (error) {
        console.log("Error updating student:", error);
    return res.status(500).json({message: "internal server error"});
    }

});

app.delete("/delete-serviceProvider/:id", async (req,res)=>{
    const {id} =req.params;
    try{
        awaitServiceProvider.findByIdAndDelete(id)
        return res.status(200).json({message: "worker deleted sucessfully"});
    }catch (error) {
        console.log ("error deleting worker:", error);
        return res.status(500).json({ message: "internal server error"});
    }
});


app.patch("/serviceProviders/:id/verify", async (req, res) => {
    try {
        const { id } = req.params;

        const updatedServiceProvider = await serviceProvider.findByIdAndUpdate(
            id,
            { isVerified: true },
            { new: true }   
        );

        if (!updatedProvider) {
            return res.status(404).json({ message: "Service provider not found" });
        }

        res.status(200).json({
            message: "Provider verified successfully",
            provider: updatedProvider
        });
    } catch (error) {
        console.error("Verification error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
});




app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});


app.use((err, req, res, next) => {
    console.error("Global Error:", err);   

    
    const statusCode = err.status || 500;
    
    res.status(statusCode).json({
        success: false,
        message: statusCode === 500 
            ? "Internal server error" 
            : err.message || "Something went wrong",
        
        ...(process.env.NODE_ENV === "development" && { stack: err.stack })
    });
});





app.listen(port, () => {
    connectDB();
    console.log('server is running on port $ {port}');
});