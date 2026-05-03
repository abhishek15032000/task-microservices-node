import amqp from "amqplib";

let channel, connection;

async function start(retries = 5, delay = 3000){
   while(retries > 0){
     try {
       connection = await amqp.connect("amqp://rabbitmq");
       channel = await connection.createChannel();
       await channel.assertQueue("task_created");
       console.log("RabbitMQ connected successfully on notification-service");

       channel.consume("task_created", (msg) => {
          if(msg){
              const message = JSON.parse(msg.content.toString());
              console.log("Received message on notification-service:", message);
              channel.ack(msg);
          }
       })
       return;
     } catch (error) {
       console.log("RabbitMQ connection error:", error.message);
       retries--;
       console.log(`Retries left: ${retries}`);
       await new Promise(resolve => setTimeout(resolve, delay));
     }
   }
   console.log("RabbitMQ connection failed after all retries");
   process.exit(1);
}

start();
