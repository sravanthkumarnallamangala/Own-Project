using UnityEngine;

public class PlayerController : MonoBehaviour
{
    public float speed = 5f;
    public bool hidden = false;

    void Update()
    {
        if (!hidden)
        {
            transform.Translate(Vector3.forward * speed * Time.deltaTime);
        }
    }

    public void Hide()
    {
        hidden = true;
        GetComponent<Renderer>().enabled = false;
        Debug.Log("Player HIDDEN");
    }

    public void Show()
    {
        hidden = false;
        GetComponent<Renderer>().enabled = true;
        Debug.Log("Player VISIBLE");
    }

    // SEEK gesture - player shows themselves to be caught
    public void Seek()
    {
        Show();
        Debug.Log("SEEK - Player revealed themselves!");
    }
}
