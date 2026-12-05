using UnityEngine;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Threading;

public class GestureReceiver : MonoBehaviour
{
    Thread receiveThread;
    UdpClient client;
    public int port = 5052;

    public PlayerController player;
    
    // Thread-safe gesture variable using lock
    private string gesture = "IDLE";
    private readonly object gestureLock = new object();

    // Property for thread-safe access
    public string Gesture
    {
        get
        {
            lock (gestureLock)
            {
                return gesture;
            }
        }
        set
        {
            lock (gestureLock)
            {
                gesture = value;
            }
        }
    }

    void Start()
    {
        receiveThread = new Thread(ReceiveData);
        receiveThread.IsBackground = true;
        receiveThread.Start();
        Debug.Log("GestureReceiver started on port " + port);
    }

    void ReceiveData()
    {
        try
        {
            client = new UdpClient(port);
            Debug.Log("UDP Client listening on port " + port);

            while (true)
            {
                IPEndPoint anyIP = new IPEndPoint(IPAddress.Any, port);
                byte[] data = client.Receive(ref anyIP);
                string receivedGesture = Encoding.UTF8.GetString(data);
                
                // Update gesture thread-safely
                Gesture = receivedGesture;
                Debug.Log("Received gesture: " + receivedGesture);
            }
        }
        catch (System.Exception e)
        {
            Debug.LogError("Error in ReceiveData: " + e.Message);
        }
    }

    void Update()
    {
        string currentGesture = Gesture;

        if (currentGesture == "MOVE")
        {
            player.Show();
            player.transform.Translate(Vector3.forward * 5f * Time.deltaTime);
        }
        else if (currentGesture == "HIDE")
        {
            player.Hide();
        }
        else if (currentGesture == "SEEK")
        {
            // SEEK gesture - player shows themselves (for hide and seek gameplay)
            player.Show();
            Debug.Log("SEEK - Player revealed!");
        }
    }

    void OnApplicationQuit()
    {
        if (receiveThread != null && receiveThread.IsAlive)
        {
            receiveThread.Abort();
        }
        if (client != null)
        {
            client.Close();
        }
    }
}
